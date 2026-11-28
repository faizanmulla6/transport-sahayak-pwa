import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  AppSettings,
  ComplaintRecord,
  DhcRequestRecord,
  FeedbackRecord,
  GrievanceComment,
  GrievanceRecord,
  MasterDataStore
} from '../types';

export const DEFAULT_SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://oqixoqgjtkzftvuyuvyv.supabase.co';

export const DEFAULT_SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_pM4ADof61nPt5Y2sjw4xtQ_yImCe-L9';

let client: SupabaseClient | null = null;
let lastUrl = '';
let lastKey = '';

export function getSupabaseClient(settings: AppSettings): SupabaseClient | null {
  if (!settings.supabase.enabled) {
    client = null;
    return null;
  }
  const url = (settings.supabase.url || DEFAULT_SUPABASE_URL).trim();
  const key = (settings.supabase.anonKey || DEFAULT_SUPABASE_KEY).trim();
  if (!url || !key) return null;

  if (!client || lastUrl !== url || lastKey !== key) {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    lastUrl = url;
    lastKey = key;
  }
  return client;
}

export async function testSupabaseConnection(
  settings: AppSettings
): Promise<{ ok: boolean; missingSchema: boolean; permissionDenied: boolean; message: string }> {
  const sb = getSupabaseClient(settings);
  if (!sb) {
    return {
      ok: false,
      missingSchema: false,
      permissionDenied: false,
      message: 'Supabase is disabled or missing URL/Key.'
    };
  }
  const { error } = await sb.from('complaints').select('id').limit(1);
  if (!error) {
    return {
      ok: true,
      missingSchema: false,
      permissionDenied: false,
      message: 'Connected to Supabase (all tables ready).'
    };
  }
  const msg = error.message || '';
  const missingSchema = msg.includes('schema cache') || msg.includes('does not exist');
  const permissionDenied = error.code === '42501' || msg.toLowerCase().includes('permission denied');
  return {
    ok: false,
    missingSchema,
    permissionDenied,
    message: missingSchema
      ? 'Connected to Supabase, but tables are not created yet. Run supabase/schema.sql in Supabase SQL Editor.'
      : permissionDenied
        ? 'Supabase permission denied (42501): Run the GRANT SQL in Supabase SQL Editor to allow anon access.'
        : msg
  };
}

export async function fetchAllFromSupabase(settings: AppSettings): Promise<{
  connected: boolean;
  missingSchema: boolean;
  permissionDenied: boolean;
  errorMessage?: string;
  complaints?: ComplaintRecord[];
  dhcRequests?: DhcRequestRecord[];
  feedbacks?: FeedbackRecord[];
  master?: MasterDataStore;
}> {
  const sb = getSupabaseClient(settings);
  if (!sb) return { connected: false, missingSchema: false, permissionDenied: false };

  try {
    const [cmpRes, dhcRes, fbRes, mstRes] = await Promise.all([
      sb.from('complaints').select('*').order('created_at', { ascending: false }).limit(500),
      sb.from('dhc_requests').select('*').order('created_at', { ascending: false }).limit(300),
      sb.from('feedbacks').select('*').order('created_at', { ascending: false }).limit(300),
      sb.from('master_data').select('payload').eq('key', 'primary').maybeSingle()
    ]);

    if (cmpRes.error) {
      const msg = cmpRes.error.message || '';
      const missingSchema = msg.includes('schema cache') || msg.includes('does not exist');
      const permissionDenied =
        cmpRes.error.code === '42501' || msg.toLowerCase().includes('permission denied');
      return {
        connected: false,
        missingSchema,
        permissionDenied,
        errorMessage: msg
      };
    }

    const complaints: ComplaintRecord[] = (cmpRes.data || []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      reqId: String(r.req_id || ''),
      reporterName: String(r.reporter_name || ''),
      tlNumber: String(r.tl_number || ''),
      transporterName: String(r.transporter_name || ''),
      roCode: String(r.ro_code || ''),
      roName: String(r.ro_name || ''),
      salesOfficer: String(r.sales_officer || ''),
      category: String(r.category || ''),
      description: String(r.description || ''),
      status: (r.status as ComplaintRecord['status']) || 'open',
      officerNote: String(r.officer_note || ''),
      createdAt: Number(r.created_at) || Date.now()
    }));

    const dhcRequests: DhcRequestRecord[] = (dhcRes.data || []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      reqId: String(r.req_id || ''),
      transporter: String(r.transporter || ''),
      dealerName: String(r.dealer_name || ''),
      tlNumber: String(r.tl_number || ''),
      change: String(r.change_summary || ''),
      reason: String(r.reason || ''),
      status: (r.status as DhcRequestRecord['status']) || 'pending',
      approvedBy: r.approved_by ? String(r.approved_by) : undefined,
      approvedAt: r.approved_at ? Number(r.approved_at) : undefined,
      createdAt: Number(r.created_at) || Date.now()
    }));

    const feedbacks: FeedbackRecord[] = (fbRes.data || []).map((r: Record<string, unknown>) => ({
      id: String(r.id),
      rating: Number(r.rating) || 5,
      isAnonymous: Boolean(r.is_anonymous),
      userName: String(r.user_name || 'Anonymous'),
      userMobile: String(r.user_mobile || ''),
      officerFeedback: String(r.officer_feedback || ''),
      depotSuggestion: String(r.depot_suggestion || ''),
      createdAt: Number(r.created_at) || Date.now()
    }));

    const master = mstRes.data?.payload ? (mstRes.data.payload as MasterDataStore) : undefined;

    return {
      connected: true,
      missingSchema: false,
      permissionDenied: false,
      complaints,
      dhcRequests,
      feedbacks,
      master
    };
  } catch (e) {
    console.warn('Supabase fetch failed:', e);
    return {
      connected: false,
      missingSchema: false,
      permissionDenied: false,
      errorMessage: e instanceof Error ? e.message : 'Network error'
    };
  }
}

export async function insertComplaintSupabase(
  settings: AppSettings,
  record: ComplaintRecord
): Promise<{ saved: boolean; id?: string; error?: string }> {
  const sb = getSupabaseClient(settings);
  if (!sb) return { saved: false, error: 'Supabase disabled' };
  const { data, error } = await sb
    .from('complaints')
    .insert({
      req_id: record.reqId,
      reporter_name: record.reporterName,
      tl_number: record.tlNumber,
      transporter_name: record.transporterName,
      ro_code: record.roCode,
      ro_name: record.roName,
      sales_officer: record.salesOfficer,
      category: record.category,
      description: record.description,
      status: record.status,
      officer_note: record.officerNote || '',
      created_at: record.createdAt
    })
    .select('id')
    .single();
  if (error) return { saved: false, error: error.message };
  return { saved: true, id: String(data.id) };
}

export async function updateComplaintStatusSupabase(
  settings: AppSettings,
  record: ComplaintRecord,
  status: ComplaintRecord['status']
): Promise<void> {
  const sb = getSupabaseClient(settings);
  if (!sb) return;
  await sb.from('complaints').update({ status }).eq('req_id', record.reqId);
}

export async function insertDhcSupabase(
  settings: AppSettings,
  record: DhcRequestRecord
): Promise<{ saved: boolean; id?: string }> {
  const sb = getSupabaseClient(settings);
  if (!sb) return { saved: false };
  const { data, error } = await sb
    .from('dhc_requests')
    .insert({
      req_id: record.reqId,
      transporter: record.transporter,
      dealer_name: record.dealerName || '',
      tl_number: record.tlNumber,
      change_summary: record.change,
      reason: record.reason,
      status: record.status,
      created_at: record.createdAt
    })
    .select('id')
    .single();
  if (error) return { saved: false };
  return { saved: true, id: String(data.id) };
}

export async function updateDhcStatusSupabase(
  settings: AppSettings,
  reqId: string,
  status: 'pending' | 'approved'
): Promise<void> {
  const sb = getSupabaseClient(settings);
  if (!sb) return;
  await sb
    .from('dhc_requests')
    .update({
      status,
      approved_by: status === 'approved' ? 'Officer (PIN)' : null,
      approved_at: status === 'approved' ? Date.now() : null
    })
    .eq('req_id', reqId);
}

export async function insertGrievanceSupabase(
  settings: AppSettings,
  record: GrievanceRecord
): Promise<{ saved: boolean; id?: string }> {
  const sb = getSupabaseClient(settings);
  if (!sb) return { saved: false };
  const { data, error } = await sb
    .from('grievances')
    .insert({
      req_id: record.reqId,
      dealer_name: record.dealerName,
      contact_number: record.contactNumber,
      subject: record.subject,
      category: record.category,
      details: record.details,
      status: record.status,
      comments: record.comments || [],
      created_at: record.createdAt
    })
    .select('id')
    .single();
  if (error) return { saved: false };
  return { saved: true, id: String(data.id) };
}

export async function updateGrievanceSupabase(
  settings: AppSettings,
  reqId: string,
  updates: { status?: GrievanceRecord['status']; comments?: GrievanceComment[] }
): Promise<void> {
  const sb = getSupabaseClient(settings);
  if (!sb) return;
  await sb.from('grievances').update(updates).eq('req_id', reqId);
}

export async function insertFeedbackSupabase(
  settings: AppSettings,
  record: FeedbackRecord
): Promise<{ saved: boolean; id?: string }> {
  const sb = getSupabaseClient(settings);
  if (!sb) return { saved: false };
  const { data, error } = await sb
    .from('feedbacks')
    .insert({
      rating: record.rating,
      is_anonymous: record.isAnonymous,
      user_name: record.userName,
      user_mobile: record.userMobile,
      officer_feedback: record.officerFeedback,
      depot_suggestion: record.depotSuggestion,
      created_at: record.createdAt
    })
    .select('id')
    .single();
  if (error) return { saved: false };
  return { saved: true, id: String(data.id) };
}

export async function pushMasterDataSupabase(
  settings: AppSettings,
  master: MasterDataStore
): Promise<{ saved: boolean; error?: string }> {
  const sb = getSupabaseClient(settings);
  if (!sb) return { saved: false, error: 'Supabase disabled' };
  const { error } = await sb.from('master_data').upsert({
    key: 'primary',
    payload: master,
    updated_at: new Date().toISOString()
  });
  if (error) return { saved: false, error: error.message };
  return { saved: true };
}
