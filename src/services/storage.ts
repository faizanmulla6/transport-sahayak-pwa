import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getDatabase,
  ref,
  onValue,
  push,
  update,
  set,
  runTransaction,
  Database
} from 'firebase/database';
import seedMaster from '../data/seedMasterData.json';
import {
  AppSettings,
  ComplaintRecord,
  DepotOfficer,
  DhcRequestRecord,
  FeedbackRecord,
  GrievanceRecord,
  MasterDataStore,
  RetailOutlet,
  SalesOfficer,
  TankLorry,
  Transporter
} from '../types';

import { DEFAULT_SUPABASE_KEY, DEFAULT_SUPABASE_URL } from './supabase';

const KEYS = {
  MASTER: 'ts_master_data_v2',
  COMPLAINTS: 'ts_complaints_v2',
  DHC: 'ts_dhc_requests_v2',
  GRIEVANCES: 'ts_grievances_v2',
  FEEDBACKS: 'ts_feedbacks_v2',
  SETTINGS: 'ts_settings_v2',
  COUNTERS: 'ts_local_counters_v2',
  LANG: 'ts_language_v2'
};

export const DEFAULT_SETTINGS: AppSettings = {
  depotName: 'Pakni Depot',
  officerPin: '1420',
  whatsappNumber: '',
  supabase: {
    enabled: true,
    url: DEFAULT_SUPABASE_URL,
    anonKey: DEFAULT_SUPABASE_KEY
  },
  firebase: {
    enabled: false,
    apiKey: 'AIzaSyCXESQpbibrESksGMydfKtEt72PePZoeaw',
    authDomain: 'helpline-7065c.firebaseapp.com',
    databaseURL: 'https://helpline-7065c-default-rtdb.firebaseio.com',
    projectId: 'helpline-7065c',
    storageBucket: 'helpline-7065c.firebasestorage.app',
    messagingSenderId: '15889040588',
    appId: '1:15889040588:web:0904244d08b68720376e69'
  }
};

export function getInitialMasterData(): MasterDataStore {
  return {
    ros: (seedMaster.ros || []) as RetailOutlet[],
    salesOfficers: (seedMaster.salesOfficers || []) as SalesOfficer[],
    depotOfficers: (seedMaster.depotOfficers || []) as DepotOfficer[],
    tankLorries: (seedMaster.tankLorries || []) as TankLorry[],
    transporters: (seedMaster.transporters || []) as Transporter[]
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    console.warn('localStorage write failed:', e);
  }
}

export function loadMasterData(): MasterDataStore {
  const saved = readJson<Partial<MasterDataStore> | null>(KEYS.MASTER, null);
  const seed = getInitialMasterData();
  if (!saved) {
    writeJson(KEYS.MASTER, seed);
    return seed;
  }
  return {
    ros: Array.isArray(saved.ros) ? saved.ros : seed.ros,
    salesOfficers: Array.isArray(saved.salesOfficers) ? saved.salesOfficers : seed.salesOfficers,
    depotOfficers: Array.isArray(saved.depotOfficers) ? saved.depotOfficers : seed.depotOfficers,
    tankLorries: Array.isArray(saved.tankLorries) ? saved.tankLorries : seed.tankLorries,
    transporters: Array.isArray(saved.transporters) ? saved.transporters : seed.transporters
  };
}

export function saveMasterData(data: MasterDataStore): void {
  writeJson(KEYS.MASTER, data);
}

export function loadSettings(): AppSettings {
  const saved = readJson<Partial<AppSettings> | null>(KEYS.SETTINGS, null);
  if (!saved) return DEFAULT_SETTINGS;
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    supabase: {
      ...DEFAULT_SETTINGS.supabase,
      ...(saved.supabase || {})
    },
    firebase: {
      ...DEFAULT_SETTINGS.firebase,
      ...(saved.firebase || {})
    }
  };
}

export function saveSettings(s: AppSettings): void {
  writeJson(KEYS.SETTINGS, s);
}

export function loadComplaints(): ComplaintRecord[] {
  return readJson<ComplaintRecord[]>(KEYS.COMPLAINTS, []);
}

export function saveComplaints(list: ComplaintRecord[]): void {
  writeJson(KEYS.COMPLAINTS, list);
}

export function loadDhcRequests(): DhcRequestRecord[] {
  return readJson<DhcRequestRecord[]>(KEYS.DHC, []);
}

export function saveDhcRequests(list: DhcRequestRecord[]): void {
  writeJson(KEYS.DHC, list);
}

export function loadGrievances(): GrievanceRecord[] {
  return readJson<GrievanceRecord[]>(KEYS.GRIEVANCES, []);
}

export function saveGrievances(list: GrievanceRecord[]): void {
  writeJson(KEYS.GRIEVANCES, list);
}

export function loadFeedbacks(): FeedbackRecord[] {
  return readJson<FeedbackRecord[]>(KEYS.FEEDBACKS, []);
}

export function saveFeedbacks(list: FeedbackRecord[]): void {
  writeJson(KEYS.FEEDBACKS, list);
}

export function loadSavedLang(): 'en' | 'hi' | 'mr' {
  const v = localStorage.getItem(KEYS.LANG);
  if (v === 'hi' || v === 'mr' || v === 'en') return v;
  return 'en';
}

export function saveLang(lang: 'en' | 'hi' | 'mr'): void {
  localStorage.setItem(KEYS.LANG, lang);
}

let fbApp: FirebaseApp | null = null;
let fbDb: Database | null = null;

export function initFirebase(settings: AppSettings): Database | null {
  if (!settings.firebase.enabled || !settings.firebase.apiKey) {
    fbDb = null;
    return null;
  }
  try {
    const existing = getApps();
    fbApp = existing.length > 0 ? existing[0] : initializeApp(settings.firebase);
    fbDb = getDatabase(fbApp);
    return fbDb;
  } catch (e) {
    console.warn('Firebase init error:', e);
    fbDb = null;
    return null;
  }
}

export function getFirebaseDb(): Database | null {
  return fbDb;
}

export function todayYmd(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yy}${mm}${dd}`;
}

export async function nextRequestId(prefix: string): Promise<string> {
  const ymd = todayYmd();
  if (fbDb) {
    try {
      const counterRef = ref(fbDb, `counters/${ymd}/${prefix}`);
      const res = await runTransaction(counterRef, (curr) => (curr || 0) + 1);
      const seq = String(res.snapshot.val() || 1).padStart(4, '0');
      return `REQ-${prefix}-${ymd}-${seq}`;
    } catch {
      // Fallback to local counter if offline or rule-restricted
    }
  }
  const counters = readJson<Record<string, number>>(KEYS.COUNTERS, {});
  const key = `${ymd}-${prefix}`;
  counters[key] = (counters[key] || 0) + 1;
  writeJson(KEYS.COUNTERS, counters);
  return `REQ-${prefix}-${ymd}-${String(counters[key]).padStart(4, '0')}`;
}

export function subscribeFirebaseSync(
  db: Database,
  callbacks: {
    onConnected: (live: boolean) => void;
    onDhc: (items: DhcRequestRecord[]) => void;
    onGrievances: (items: GrievanceRecord[]) => void;
    onComplaints: (items: ComplaintRecord[]) => void;
    onFeedbacks: (items: FeedbackRecord[]) => void;
  }
): () => void {
  const unsubs: (() => void)[] = [];

  unsubs.push(
    onValue(ref(db, '.info/connected'), (snap) => {
      callbacks.onConnected(snap.val() === true);
    })
  );

  unsubs.push(
    onValue(
      ref(db, 'dhcRequests'),
      (snap) => {
        const items: DhcRequestRecord[] = [];
        snap.forEach((child) => {
          const val = child.val();
          items.push({ ...val, id: child.key || val.reqId });
        });
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        callbacks.onDhc(items);
      },
      () => {}
    )
  );

  unsubs.push(
    onValue(
      ref(db, 'grievances'),
      (snap) => {
        const items: GrievanceRecord[] = [];
        snap.forEach((child) => {
          const val = child.val();
          const commentsObj = val.comments || {};
          const comments = Object.keys(commentsObj)
            .map((k) => ({ id: k, ...commentsObj[k] }))
            .sort((a, b) => (a.at || 0) - (b.at || 0));
          items.push({ ...val, id: child.key || val.reqId, comments });
        });
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        callbacks.onGrievances(items);
      },
      () => {}
    )
  );

  unsubs.push(
    onValue(
      ref(db, 'tsComplaints'),
      (snap) => {
        const items: ComplaintRecord[] = [];
        snap.forEach((child) => {
          const val = child.val();
          items.push({ ...val, id: child.key || val.reqId });
        });
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        callbacks.onComplaints(items);
      },
      () => {}
    )
  );

  unsubs.push(
    onValue(
      ref(db, 'tsFeedbacks'),
      (snap) => {
        const items: FeedbackRecord[] = [];
        snap.forEach((child) => {
          const val = child.val();
          items.push({ ...val, id: child.key || String(val.createdAt) });
        });
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        callbacks.onFeedbacks(items);
      },
      () => {}
    )
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function pushToFirebase(path: string, payload: Record<string, unknown>): Promise<string | null> {
  if (!fbDb) return null;
  try {
    const newRef = push(ref(fbDb, path));
    await set(newRef, payload);
    return newRef.key;
  } catch (e) {
    console.warn(`Firebase push ${path} skipped:`, e);
    return null;
  }
}

export async function updateInFirebase(path: string, updates: Record<string, unknown>): Promise<void> {
  if (!fbDb) return;
  try {
    await update(ref(fbDb, path), updates);
  } catch (e) {
    console.warn(`Firebase update ${path} skipped:`, e);
  }
}
