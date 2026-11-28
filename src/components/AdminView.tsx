import React, { useMemo, useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  FileSpreadsheet,
  Lock,
  Plus,
  RefreshCw,
  Save,
  Shield,
  ShieldCheck,
  Trash2,
  Truck,
  Unlock,
  Upload,
  UserCheck,
  Users
} from 'lucide-react';
import { TrackerView } from './SecurityAndTrackerView';
import {
  AppSettings,
  ComplaintRecord,
  DepotOfficer,
  DhcRequestRecord,
  FeedbackRecord,
  MasterDataStore,
  RetailOutlet,
  SalesOfficer,
  TankLorry,
  Transporter
} from '../types';
import {
  exportFullMasterWorkbook,
  exportSheetToXlsx,
  mapImportedDepotOfficers,
  mapImportedRos,
  mapImportedSalesOfficers,
  mapImportedTankLorries,
  mapImportedTransporters,
  parseExcelFile
} from '../utils/excel';

type AdminTab =
  | 'complaints'
  | 'gateClearance'
  | 'ros'
  | 'salesOfficers'
  | 'depotOfficers'
  | 'tankLorries'
  | 'transporters'
  | 'reports'
  | 'settings';

interface AdminViewProps {
  master: MasterDataStore;
  settings: AppSettings;
  complaints: ComplaintRecord[];
  dhcRequests: DhcRequestRecord[];
  feedbacks: FeedbackRecord[];
  supabaseStatus: {
    connected: boolean;
    missingSchema: boolean;
    permissionDenied: boolean;
    errorMessage?: string;
  };
  officerUnlocked: boolean;
  onUnlock: (pin: string) => boolean;
  onUpdateComplaintStatus: (id: string, status: ComplaintRecord['status']) => Promise<void>;
  onToggleDhcStatus: (id: string, nextStatus: 'pending' | 'approved') => Promise<void>;
  onUpdateMaster: (next: MasterDataStore) => void;
  onResetMaster: () => void;
  onUpdateSettings: (next: AppSettings) => void;
  onSyncMasterToSupabase: () => Promise<void>;
  onTestSupabase: (overrideSettings?: AppSettings) => Promise<void>;
  showToast: (msg: string, err?: boolean) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  master,
  settings,
  complaints,
  dhcRequests,
  feedbacks,
  supabaseStatus,
  officerUnlocked,
  onUnlock,
  onUpdateComplaintStatus,
  onToggleDhcStatus,
  onUpdateMaster,
  onResetMaster,
  onUpdateSettings,
  onSyncMasterToSupabase,
  onTestSupabase,
  showToast
}) => {
  const [pinInput, setPinInput] = useState('');
  const [tab, setTab] = useState<AdminTab>('complaints');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal editing state
  const [editingRo, setEditingRo] = useState<RetailOutlet | null>(null);
  const [editingSo, setEditingSo] = useState<SalesOfficer | null>(null);
  const [editingDo, setEditingDo] = useState<DepotOfficer | null>(null);
  const [editingTl, setEditingTl] = useState<TankLorry | null>(null);
  const [editingTr, setEditingTr] = useState<Transporter | null>(null);
  const [isNewModal, setIsNewModal] = useState(false);

  // Settings local draft
  const [settingsDraft, setSettingsDraft] = useState<AppSettings>(settings);

  const filteredRos = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return master.ros;
    return master.ros.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.customerCode.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.salesOfficer.toLowerCase().includes(q) ||
        r.salesArea.toLowerCase().includes(q)
    );
  }, [master.ros, search]);

  const filteredSos = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return master.salesOfficers;
    return master.salesOfficers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.salesOffice.toLowerCase().includes(q) ||
        s.salesArea.toLowerCase().includes(q) ||
        s.mobile.toLowerCase().includes(q)
    );
  }, [master.salesOfficers, search]);

  const filteredDos = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return master.depotOfficers;
    return master.depotOfficers.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.designation.toLowerCase().includes(q) ||
        d.email.toLowerCase().includes(q) ||
        d.phone.toLowerCase().includes(q)
    );
  }, [master.depotOfficers, search]);

  const filteredTls = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return master.tankLorries;
    return master.tankLorries.filter(
      (t) =>
        t.tlNumber.toLowerCase().includes(q) ||
        t.transporterName.toLowerCase().includes(q) ||
        t.vc.toLowerCase().includes(q)
    );
  }, [master.tankLorries, search]);

  const filteredTrs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return master.transporters;
    return master.transporters.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.vc.toLowerCase().includes(q) ||
        t.phone.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q)
    );
  }, [master.transporters, search]);

  const avgRating = useMemo(() => {
    if (feedbacks.length === 0) return '—';
    const sum = feedbacks.reduce((acc, f) => acc + f.rating, 0);
    return (sum / feedbacks.length).toFixed(1) + ' ★';
  }, [feedbacks]);

  if (!officerUnlocked) {
    return (
      <div className="card" style={{ maxWidth: 460, margin: '32px auto', textAlign: 'center' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: '#E0F2FE',
            color: 'var(--brand-blue)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12
          }}
        >
          <Lock size={26} />
        </div>
        <h2 className="section-title">Admin &amp; Master Data Panel</h2>
        <p className="section-sub">
          Enter the Officer PIN to manage ROs, Sales Officers, Depot Officers, Tank Lorries, Transporters &amp; Reports.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (onUnlock(pinInput)) setPinInput('');
          }}
          style={{ display: 'grid', gap: 12 }}
        >
          <input
            type="password"
            className="mono"
            placeholder="Enter Officer PIN"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            style={{ textAlign: 'center', fontSize: 18 }}
          />
          <button type="submit" className="btn-primary">
            <Unlock size={16} /> Unlock Admin Panel
          </button>
        </form>
      </div>
    );
  }

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const rows = await parseExcelFile(file);
      if (rows.length === 0) {
        showToast('No rows found in the uploaded file.', true);
        return;
      }

      if (tab === 'ros') {
        const mapped = mapImportedRos(rows);
        if (mapped.length === 0) {
          showToast('Could not detect RO columns (Customer, Name 1, etc.).', true);
          return;
        }
        onUpdateMaster({ ...master, ros: mapped });
        showToast(`Imported ${mapped.length} Retail Outlets!`);
      } else if (tab === 'salesOfficers') {
        const mapped = mapImportedSalesOfficers(rows);
        onUpdateMaster({ ...master, salesOfficers: mapped });
        showToast(`Imported ${mapped.length} Sales Officers!`);
      } else if (tab === 'depotOfficers') {
        const mapped = mapImportedDepotOfficers(rows);
        onUpdateMaster({ ...master, depotOfficers: mapped });
        showToast(`Imported ${mapped.length} Depot Officers!`);
      } else if (tab === 'tankLorries') {
        const mapped = mapImportedTankLorries(rows);
        onUpdateMaster({ ...master, tankLorries: mapped });
        showToast(`Imported ${mapped.length} Tank Lorries!`);
      } else if (tab === 'transporters') {
        const mapped = mapImportedTransporters(rows);
        onUpdateMaster({ ...master, transporters: mapped });
        showToast(`Imported ${mapped.length} Transporters!`);
      }
      setPage(1);
    } catch (err) {
      console.error(err);
      showToast('Failed to parse Excel/CSV file.', true);
    }
  };

  const handleExportCurrent = () => {
    if (tab === 'ros') {
      exportSheetToXlsx(
        'RO_Master_Export.xlsx',
        'RO Master',
        master.ros.map((r) => ({
          Customer: r.customerCode,
          'Name 1': r.name,
          'Sales Office Desc': r.salesOffice,
          'Sales Grp': r.salesGroup,
          'Sales Area': r.salesArea,
          'Sales Officer': r.salesOfficer,
          'Name 3': r.address1,
          'Name 4': r.address2,
          City: r.city,
          District: r.district,
          'Post.Code': r.postCode,
          'Mobile no': r.mobile1,
          'Mobile no 2': r.mobile2,
          Email_Id: r.email,
          Latitude: r.lat,
          Longitude: r.lng,
          'RTKM (Two way KM)': r.rtkm
        }))
      );
    } else if (tab === 'salesOfficers') {
      exportSheetToXlsx(
        'Sales_Officers_Export.xlsx',
        'Sales Officers',
        master.salesOfficers.map((s) => ({
          ID: s.id,
          Name: s.name,
          Designation: s.designation,
          'Sales Office': s.salesOffice,
          'Sales Area': s.salesArea,
          'Mobile No': s.mobile,
          Email: s.email
        }))
      );
    } else if (tab === 'depotOfficers') {
      exportSheetToXlsx(
        'Depot_Officers_Export.xlsx',
        'Depot Officers',
        master.depotOfficers.map((d) => ({
          ID: d.id,
          Name: d.name,
          Designation: d.designation,
          Depot: d.depot,
          'Contact No': d.phone,
          Email: d.email,
          'Email Role': d.emailRole,
          'Emergency TREM': d.showOnTrem ? 'Yes' : 'No'
        }))
      );
    } else if (tab === 'tankLorries') {
      exportSheetToXlsx(
        'Tank_Lorries_Export.xlsx',
        'Tank Lorries',
        master.tankLorries.map((t) => ({
          'S.No': t.sNo,
          VC: t.vc,
          'NAME OF TRANSPORTER': t.transporterName,
          'TANK LORRY NO': t.tlNumber,
          'Capacity in KL': t.capacityKl,
          Email: t.email,
          'Transporter no': t.phone,
          Status: t.status
        }))
      );
    } else if (tab === 'transporters') {
      exportSheetToXlsx(
        'Transporters_Export.xlsx',
        'Transporters',
        master.transporters.map((tr) => ({
          VC: tr.vc,
          'Transporter Name': tr.name,
          'Contact No': tr.phone,
          Email: tr.email,
          Address: tr.address,
          Status: tr.status
        }))
      );
    }
    showToast('Exported Excel file.');
  };

  const openAddModal = () => {
    setIsNewModal(true);
    if (tab === 'ros') {
      setEditingRo({
        id: `RO-${Date.now()}`,
        customerCode: '',
        name: '',
        salesOffice: '',
        salesGroup: '',
        salesArea: '',
        salesOfficer: '',
        address1: '',
        address2: '',
        city: '',
        district: '',
        postCode: '',
        mobile1: '',
        mobile2: '',
        email: '',
        lat: 0,
        lng: 0,
        rtkm: 0
      });
    } else if (tab === 'salesOfficers') {
      setEditingSo({
        id: `SO-${String(master.salesOfficers.length + 1).padStart(3, '0')}`,
        name: '',
        designation: 'Sales Officer (Retail)',
        salesOffice: '',
        salesArea: '',
        mobile: '',
        email: ''
      });
    } else if (tab === 'depotOfficers') {
      setEditingDo({
        id: `DO-${String(master.depotOfficers.length + 1).padStart(3, '0')}`,
        name: '',
        designation: 'Depot Officer',
        depot: settings.depotName,
        phone: '',
        email: '',
        emailRole: 'cc',
        showOnTrem: true
      });
    } else if (tab === 'tankLorries') {
      setEditingTl({
        id: `TL-${Date.now()}`,
        sNo: master.tankLorries.length + 1,
        vc: '',
        transporterName: '',
        tlNumber: '',
        capacityKl: 12,
        email: '',
        phone: '',
        status: 'Active'
      });
    } else if (tab === 'transporters') {
      setEditingTr({
        id: `TR-${Date.now()}`,
        vc: '',
        name: '',
        phone: '',
        email: '',
        address: '',
        status: 'Active'
      });
    }
  };

  const adminTabs: { id: AdminTab; label: string; count?: number; icon: React.ReactNode }[] = [
    { id: 'complaints', label: 'Complaints & Log', count: complaints.length, icon: <ClipboardList size={15} /> },
    { id: 'gateClearance', label: 'Gate Clearance', count: dhcRequests.length, icon: <ShieldCheck size={15} /> },
    { id: 'ros', label: 'ROs List', count: master.ros.length, icon: <Building2 size={15} /> },
    { id: 'salesOfficers', label: 'Sales Officers', count: master.salesOfficers.length, icon: <UserCheck size={15} /> },
    { id: 'depotOfficers', label: 'Depot Officers', count: master.depotOfficers.length, icon: <Shield size={15} /> },
    { id: 'tankLorries', label: 'Tank Lorries', count: master.tankLorries.length, icon: <Truck size={15} /> },
    { id: 'transporters', label: 'Transporters', count: master.transporters.length, icon: <Users size={15} /> },
    { id: 'reports', label: 'Reports & Feedback', icon: <FileSpreadsheet size={15} /> },
    { id: 'settings', label: 'Settings & Sync', icon: <Save size={15} /> }
  ];

  const isMasterTab = tab !== 'reports' && tab !== 'settings' && tab !== 'gateClearance' && tab !== 'complaints';

  const filteredDhc = dhcRequests.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.tlNumber.toLowerCase().includes(q) ||
      d.transporter.toLowerCase().includes(q) ||
      d.reqId.toLowerCase().includes(q)
    );
  });

  const roPageItems = filteredRos.slice((page - 1) * pageSize, page * pageSize);
  const totalRoPages = Math.max(1, Math.ceil(filteredRos.length / pageSize));

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <div>
            <h2 className="section-title">Master Data &amp; Depot Admin Panel</h2>
            <p className="section-sub" style={{ marginBottom: 0 }}>
              Manage ROs, Sales Officers, Depot Officers, Tank Lorries &amp; Transporters. Supports Excel (.xlsx) Import &amp; Export.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => {
              exportFullMasterWorkbook(master, complaints);
              showToast('Downloaded full Master Workbook (.xlsx)');
            }}
          >
            <Download size={15} /> Export Full Workbook (.xlsx)
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          {adminTabs.map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              className={`tab ${tab === tItem.id ? 'active' : ''}`}
              onClick={() => {
                setTab(tItem.id);
                setSearch('');
                setPage(1);
              }}
            >
              {tItem.icon}
              <span>
                {tItem.label}
                {tItem.count !== undefined ? ` (${tItem.count})` : ''}
              </span>
            </button>
          ))}
        </div>
      </div>

      {isMasterTab && (
        <div className="card" style={{ marginBottom: 14, padding: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
            <input
              type="text"
              placeholder={`Search ${tab}…`}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              style={{ maxWidth: 320 }}
            />

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn-primary btn-sm" onClick={openAddModal}>
                <Plus size={15} /> Add New
              </button>
              <button type="button" className="btn-ghost btn-sm" onClick={handleImportClick}>
                <Upload size={15} /> Import .xlsx
              </button>
              <button type="button" className="btn-ghost btn-sm" onClick={handleExportCurrent}>
                <Download size={15} /> Export .xlsx
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. ROs LIST */}
      {tab === 'ros' && (
        <div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>RO Name</th>
                  <th>Territory / Area</th>
                  <th>Sales Officer</th>
                  <th>City / Dist</th>
                  <th>Mobile</th>
                  <th>RTKM</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {roPageItems.map((ro) => (
                  <tr key={ro.id}>
                    <td className="mono">{ro.customerCode}</td>
                    <td>
                      <strong>{ro.name}</strong>
                      {ro.email && <div style={{ fontSize: 11.5, color: 'var(--ink-faint)' }}>{ro.email}</div>}
                    </td>
                    <td>
                      <div>{ro.salesOffice}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>{ro.salesArea}</div>
                    </td>
                    <td>{ro.salesOfficer || '—'}</td>
                    <td>
                      {ro.city}, {ro.district}
                    </td>
                    <td className="mono">{ro.mobile1 || '—'}</td>
                    <td className="mono">{ro.rtkm}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn-ghost btn-sm"
                          onClick={() => {
                            setIsNewModal(false);
                            setEditingRo({ ...ro });
                          }}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn-danger btn-sm"
                          onClick={() => {
                            if (confirm(`Delete RO ${ro.name}?`)) {
                              onUpdateMaster({ ...master, ros: master.ros.filter((x) => x.id !== ro.id) });
                              showToast('RO deleted.');
                            }
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <span style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
              Page {page} of {totalRoPages} ({filteredRos.length} ROs)
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn-ghost btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn-ghost btn-sm"
                disabled={page >= totalRoPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. SALES OFFICERS */}
      {tab === 'salesOfficers' && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Designation</th>
                <th>Sales Office / Area</th>
                <th>Contact No</th>
                <th>Email</th>
                <th>Assigned ROs</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSos.map((so) => {
                const roCount = master.ros.filter(
                  (r) => r.salesOfficer.trim().toLowerCase() === so.name.trim().toLowerCase()
                ).length;
                return (
                  <tr key={so.id}>
                    <td>
                      <strong>{so.name}</strong>
                    </td>
                    <td>{so.designation}</td>
                    <td>
                      <div>{so.salesOffice}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>{so.salesArea}</div>
                    </td>
                    <td className="mono">{so.mobile || <span style={{ color: 'var(--ink-faint)' }}>Not set</span>}</td>
                    <td>{so.email || <span style={{ color: 'var(--ink-faint)' }}>Not set</span>}</td>
                    <td>
                      <span className="pill local">{roCount} ROs</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn-ghost btn-sm"
                          onClick={() => {
                            setIsNewModal(false);
                            setEditingSo({ ...so });
                          }}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn-danger btn-sm"
                          onClick={() => {
                            if (confirm(`Delete Sales Officer ${so.name}?`)) {
                              onUpdateMaster({
                                ...master,
                                salesOfficers: master.salesOfficers.filter((x) => x.id !== so.id)
                              });
                              showToast('Sales Officer deleted.');
                            }
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. DEPOT OFFICERS */}
      {tab === 'depotOfficers' && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Designation</th>
                <th>Depot</th>
                <th>Contact No</th>
                <th>Email</th>
                <th>Mail Route</th>
                <th>TREM Card</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDos.map((d) => (
                <tr key={d.id}>
                  <td>
                    <strong>{d.name}</strong>
                  </td>
                  <td>{d.designation}</td>
                  <td>{d.depot}</td>
                  <td className="mono">{d.phone || <span style={{ color: 'var(--ink-faint)' }}>Not set</span>}</td>
                  <td>{d.email}</td>
                  <td>
                    <span className="status-badge in-progress">{d.emailRole.toUpperCase()}</span>
                  </td>
                  <td>{d.showOnTrem ? 'Yes' : 'No'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-ghost btn-sm"
                        onClick={() => {
                          setIsNewModal(false);
                          setEditingDo({ ...d });
                        }}
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn-danger btn-sm"
                        onClick={() => {
                          if (confirm(`Delete Depot Officer ${d.name}?`)) {
                            onUpdateMaster({
                              ...master,
                              depotOfficers: master.depotOfficers.filter((x) => x.id !== d.id)
                            });
                            showToast('Depot Officer deleted.');
                          }
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. TANK LORRIES */}
      {tab === 'tankLorries' && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>TL Number</th>
                <th>VC</th>
                <th>Transporter</th>
                <th>Capacity</th>
                <th>Phone / Email</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTls.map((tl) => (
                <tr key={tl.id}>
                  <td className="mono">{tl.sNo}</td>
                  <td className="mono">
                    <strong>{tl.tlNumber}</strong>
                  </td>
                  <td className="mono">{tl.vc}</td>
                  <td>{tl.transporterName}</td>
                  <td className="mono">{tl.capacityKl} KL</td>
                  <td>
                    <div className="mono" style={{ fontSize: 12 }}>{tl.phone}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-faint)' }}>{tl.email}</div>
                  </td>
                  <td>
                    <span className={`status-badge ${tl.status.toLowerCase()}`}>{tl.status}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn-ghost btn-sm"
                        onClick={() => {
                          setIsNewModal(false);
                          setEditingTl({ ...tl });
                        }}
                      >
                        <Edit3 size={13} />
                      </button>
                      <button
                        type="button"
                        className="btn-danger btn-sm"
                        onClick={() => {
                          if (confirm(`Delete Tank Lorry ${tl.tlNumber}?`)) {
                            onUpdateMaster({
                              ...master,
                              tankLorries: master.tankLorries.filter((x) => x.id !== tl.id)
                            });
                            showToast('Tank Lorry deleted.');
                          }
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. TRANSPORTERS */}
      {tab === 'transporters' && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>VC</th>
                <th>Transporter Name</th>
                <th>Contact No</th>
                <th>Email</th>
                <th>Fleet (TLs / KL)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrs.map((tr) => {
                const fleet = master.tankLorries.filter(
                  (tl) =>
                    (tr.vc && tl.vc === tr.vc) ||
                    tl.transporterName.trim().toLowerCase() === tr.name.trim().toLowerCase()
                );
                const totalKl = fleet.reduce((acc, f) => acc + (Number(f.capacityKl) || 0), 0);
                return (
                  <tr key={tr.id}>
                    <td className="mono">{tr.vc || '—'}</td>
                    <td>
                      <strong>{tr.name}</strong>
                      {tr.address && <div style={{ fontSize: 11.5, color: 'var(--ink-faint)' }}>{tr.address}</div>}
                    </td>
                    <td className="mono">{tr.phone || '—'}</td>
                    <td>{tr.email || '—'}</td>
                    <td>
                      <span className="pill local">
                        {fleet.length} TLs · {totalKl} KL
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${tr.status.toLowerCase()}`}>{tr.status}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn-ghost btn-sm"
                          onClick={() => {
                            setIsNewModal(false);
                            setEditingTr({ ...tr });
                          }}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn-danger btn-sm"
                          onClick={() => {
                            if (confirm(`Delete Transporter ${tr.name}?`)) {
                              onUpdateMaster({
                                ...master,
                                transporters: master.transporters.filter((x) => x.id !== tr.id)
                              });
                              showToast('Transporter deleted.');
                            }
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* COMPLAINTS & LOG REGISTER */}
      {tab === 'complaints' && (
        <TrackerView
          complaints={complaints}
          officerUnlocked={officerUnlocked}
          onUnlock={onUnlock}
          onUpdateComplaintStatus={onUpdateComplaintStatus}
        />
      )}

      {/* 0. GATE CLEARANCE */}
      {tab === 'gateClearance' && (
        <div>
          <div className="card" style={{ marginBottom: 14, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <div>
                <h3 className="section-title" style={{ fontSize: 17 }}>
                  Gate Clearance — Driver &amp; Helper Change
                </h3>
                <p className="section-sub" style={{ marginBottom: 0 }}>
                  Approve or revert TL security gate clearance requests submitted via Helpline Desk.
                </p>
              </div>
              <input
                type="text"
                placeholder="Search TL / Transporter / Req ID…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ maxWidth: 280 }}
              />
            </div>
          </div>

          {filteredDhc.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', color: 'var(--ink-faint)' }}>
              No Driver/Helper Change requests submitted yet.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {filteredDhc.map((item) => (
                <div
                  key={item.id}
                  className="card"
                  style={{
                    padding: '14px 16px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12
                  }}
                >
                  <div>
                    <div className="slip-id">
                      {item.reqId} · {new Date(item.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 15, color: 'var(--brand-blue-deep)' }}>
                      {item.tlNumber}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2 }}>
                      {item.transporter} — {item.change}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <span className={`status-badge ${item.status}`}>
                      {item.status === 'approved' ? 'Approved' : 'Pending'}
                    </span>
                    <button
                      type="button"
                      className="btn-ghost btn-sm"
                      onClick={() => onToggleDhcStatus(item.id, item.status === 'approved' ? 'pending' : 'approved')}
                    >
                      <CheckCircle2 size={14} />
                      {item.status === 'approved' ? 'Revert to Pending' : 'Mark Approved'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. REPORTS & FEEDBACK */}
      {tab === 'reports' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div className="stats-strip">
            <div className="stat-box">
              <div className="stat-label">Total Complaints</div>
              <div className="stat-val">{complaints.length}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Open Complaints</div>
              <div className="stat-val">{complaints.filter((c) => c.status !== 'resolved').length}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Pending Gate DHC</div>
              <div className="stat-val">{dhcRequests.filter((d) => d.status === 'pending').length}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Avg Feedback ({feedbacks.length})</div>
              <div className="stat-val">{avgRating}</div>
            </div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h3 className="section-title" style={{ fontSize: 17 }}>
                  Complaints &amp; Depot Feedback Export
                </h3>
                <p className="section-sub" style={{ marginBottom: 0 }}>
                  Download complaints and feedback reports as Excel sheets for Depot review.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => {
                    exportSheetToXlsx(
                      'Transport_Sahayak_Complaints.xlsx',
                      'Complaints',
                      complaints.map((c) => ({
                        RefID: c.reqId,
                        Date: new Date(c.createdAt).toLocaleString('en-IN'),
                        TL: c.tlNumber,
                        Transporter: c.transporterName,
                        RO: c.roName,
                        Code: c.roCode,
                        SalesOfficer: c.salesOfficer,
                        Category: c.category,
                        Description: c.description,
                        Status: c.status
                      }))
                    );
                    showToast('Complaints exported.');
                  }}
                >
                  <Download size={14} /> Export Complaints
                </button>
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => {
                    exportSheetToXlsx(
                      'Depot_Feedback.xlsx',
                      'Feedback',
                      feedbacks.map((f) => ({
                        Date: new Date(f.createdAt).toLocaleString('en-IN'),
                        Rating: f.rating,
                        User: f.userName,
                        Mobile: f.userMobile,
                        OfficerFeedback: f.officerFeedback,
                        Suggestion: f.depotSuggestion
                      }))
                    );
                    showToast('Feedback exported.');
                  }}
                >
                  <Download size={14} /> Export Feedback
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. SETTINGS & SYNC */}
      {tab === 'settings' && (
        <div className="card" style={{ maxWidth: 760 }}>
          <h3 className="section-title" style={{ fontSize: 18 }}>
            Depot Settings, PIN &amp; Supabase Database Sync
          </h3>
          <p className="section-sub">
            Configure Depot details, Officer/Admin PIN, WhatsApp routing number, and Supabase database connection.
          </p>

          <div
            style={{
              padding: 12,
              borderRadius: 9,
              marginBottom: 16,
              background: supabaseStatus.connected ? 'var(--success-soft)' : 'var(--warning-soft)',
              color: supabaseStatus.connected ? 'var(--success)' : 'var(--warning)',
              fontSize: 13,
              fontWeight: 600
            }}
          >
            {supabaseStatus.connected
              ? '● Supabase connected & tables ready.'
              : supabaseStatus.permissionDenied
                ? '⚠ Supabase tables found, but permission denied (42501). Run the GRANT SQL in Supabase SQL Editor.'
                : supabaseStatus.missingSchema
                  ? '⚠ Supabase reachable, but tables are not created yet. Run supabase/schema.sql in Supabase SQL Editor.'
                  : supabaseStatus.errorMessage
                    ? `● Supabase error: ${supabaseStatus.errorMessage}`
                    : '● Supabase offline or disabled — saving locally in browser storage.'}
          </div>

          <div className="field-row cols-3">
            <div className="field">
              <label>Depot Name</label>
              <input
                type="text"
                value={settingsDraft.depotName}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, depotName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Officer / Admin PIN</label>
              <input
                type="password"
                className="mono"
                value={settingsDraft.officerPin}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, officerPin: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Depot WhatsApp No. (with 91)</label>
              <input
                type="tel"
                className="mono"
                placeholder="e.g. 919876543210"
                value={settingsDraft.whatsappNumber}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
              />
            </div>
          </div>

          <div className={`subblock ${settingsDraft.supabase.enabled ? 'open' : ''}`}>
            <div className="subblock-head">
              <label>
                <input
                  type="checkbox"
                  checked={settingsDraft.supabase.enabled}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      supabase: { ...settingsDraft.supabase, enabled: e.target.checked }
                    })
                  }
                />
                Enable Supabase Database Sync
              </label>
            </div>
            {settingsDraft.supabase.enabled && (
              <div className="field-row cols-2" style={{ marginTop: 12, marginBottom: 0 }}>
                <div className="field">
                  <label>Supabase Project URL</label>
                  <input
                    type="text"
                    className="mono"
                    value={settingsDraft.supabase.url}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        supabase: { ...settingsDraft.supabase, url: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="field">
                  <label>Supabase Publishable / Anon Key</label>
                  <input
                    type="text"
                    className="mono"
                    value={settingsDraft.supabase.anonKey}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        supabase: { ...settingsDraft.supabase, anonKey: e.target.value }
                      })
                    }
                  />
                </div>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                onUpdateSettings(settingsDraft);
                showToast('Settings saved!');
              }}
            >
              <Save size={16} /> Save Settings
            </button>

            <button type="button" className="btn-ghost" onClick={() => onTestSupabase(settingsDraft)}>
              Test Supabase Connection
            </button>

            <button type="button" className="btn-secondary" onClick={onSyncMasterToSupabase}>
              Push Master Data to Supabase
            </button>

            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                if (confirm('Reset all Master Data (ROs, Sales Officers, Depot Officers, TLs, Transporters) back to the original Excel seed?')) {
                  onResetMaster();
                  showToast('Master Data restored from initial Excel seed.');
                }
              }}
            >
              <RefreshCw size={16} /> Reset Master Data to Excel Seed
            </button>
          </div>
        </div>
      )}

      {/* ---------- MODALS ---------- */}
      {editingRo && (
        <div className="modal-backdrop" onClick={() => setEditingRo(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">{isNewModal ? 'Add Retail Outlet' : 'Edit Retail Outlet'}</h3>
            <div className="field-row cols-2" style={{ marginTop: 14 }}>
              <div className="field">
                <label>Customer Code</label>
                <input
                  type="text"
                  className="mono"
                  value={editingRo.customerCode}
                  onChange={(e) => setEditingRo({ ...editingRo, customerCode: e.target.value })}
                />
              </div>
              <div className="field">
                <label>RO Name</label>
                <input
                  type="text"
                  value={editingRo.name}
                  onChange={(e) => setEditingRo({ ...editingRo, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Sales Office Desc</label>
                <input
                  type="text"
                  value={editingRo.salesOffice}
                  onChange={(e) => setEditingRo({ ...editingRo, salesOffice: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Sales Area</label>
                <input
                  type="text"
                  value={editingRo.salesArea}
                  onChange={(e) => setEditingRo({ ...editingRo, salesArea: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Sales Officer</label>
                <input
                  type="text"
                  list="so-names-list"
                  value={editingRo.salesOfficer}
                  onChange={(e) => setEditingRo({ ...editingRo, salesOfficer: e.target.value })}
                />
                <datalist id="so-names-list">
                  {master.salesOfficers.map((s) => (
                    <option key={s.id} value={s.name} />
                  ))}
                </datalist>
              </div>
              <div className="field">
                <label>City</label>
                <input
                  type="text"
                  value={editingRo.city}
                  onChange={(e) => setEditingRo({ ...editingRo, city: e.target.value })}
                />
              </div>
              <div className="field">
                <label>District</label>
                <input
                  type="text"
                  value={editingRo.district}
                  onChange={(e) => setEditingRo({ ...editingRo, district: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Pin Code</label>
                <input
                  type="text"
                  className="mono"
                  value={editingRo.postCode}
                  onChange={(e) => setEditingRo({ ...editingRo, postCode: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Mobile 1</label>
                <input
                  type="tel"
                  className="mono"
                  value={editingRo.mobile1}
                  onChange={(e) => setEditingRo({ ...editingRo, mobile1: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Mobile 2</label>
                <input
                  type="tel"
                  className="mono"
                  value={editingRo.mobile2}
                  onChange={(e) => setEditingRo({ ...editingRo, mobile2: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  value={editingRo.email}
                  onChange={(e) => setEditingRo({ ...editingRo, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label>RTKM (Two-way KM)</label>
                <input
                  type="number"
                  value={editingRo.rtkm}
                  onChange={(e) => setEditingRo({ ...editingRo, rtkm: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={editingRo.lat}
                  onChange={(e) => setEditingRo({ ...editingRo, lat: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={editingRo.lng}
                  onChange={(e) => setEditingRo({ ...editingRo, lng: Number(e.target.value) })}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-ghost" onClick={() => setEditingRo(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (!editingRo.name.trim()) {
                    showToast('RO Name is required.', true);
                    return;
                  }
                  const nextList = isNewModal
                    ? [editingRo, ...master.ros]
                    : master.ros.map((r) => (r.id === editingRo.id ? editingRo : r));
                  onUpdateMaster({ ...master, ros: nextList });
                  setEditingRo(null);
                  showToast('RO saved.');
                }}
              >
                Save RO
              </button>
            </div>
          </div>
        </div>
      )}

      {editingSo && (
        <div className="modal-backdrop" onClick={() => setEditingSo(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">{isNewModal ? 'Add Sales Officer' : 'Edit Sales Officer'}</h3>
            <div className="field-row cols-2" style={{ marginTop: 14 }}>
              <div className="field">
                <label>Name</label>
                <input
                  type="text"
                  value={editingSo.name}
                  onChange={(e) => setEditingSo({ ...editingSo, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Designation</label>
                <input
                  type="text"
                  value={editingSo.designation}
                  onChange={(e) => setEditingSo({ ...editingSo, designation: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Sales Office / Territory</label>
                <input
                  type="text"
                  value={editingSo.salesOffice}
                  onChange={(e) => setEditingSo({ ...editingSo, salesOffice: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Sales Area</label>
                <input
                  type="text"
                  value={editingSo.salesArea}
                  onChange={(e) => setEditingSo({ ...editingSo, salesArea: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Contact No</label>
                <input
                  type="tel"
                  className="mono"
                  value={editingSo.mobile}
                  onChange={(e) => setEditingSo({ ...editingSo, mobile: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  value={editingSo.email}
                  onChange={(e) => setEditingSo({ ...editingSo, email: e.target.value })}
                />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-ghost" onClick={() => setEditingSo(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (!editingSo.name.trim()) {
                    showToast('Sales Officer name is required.', true);
                    return;
                  }
                  const nextList = isNewModal
                    ? [editingSo, ...master.salesOfficers]
                    : master.salesOfficers.map((s) => (s.id === editingSo.id ? editingSo : s));
                  onUpdateMaster({ ...master, salesOfficers: nextList });
                  setEditingSo(null);
                  showToast('Sales Officer saved.');
                }}
              >
                Save Sales Officer
              </button>
            </div>
          </div>
        </div>
      )}

      {editingDo && (
        <div className="modal-backdrop" onClick={() => setEditingDo(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">{isNewModal ? 'Add Depot Officer' : 'Edit Depot Officer'}</h3>
            <div className="field-row cols-2" style={{ marginTop: 14 }}>
              <div className="field">
                <label>Officer Name</label>
                <input
                  type="text"
                  value={editingDo.name}
                  onChange={(e) => setEditingDo({ ...editingDo, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Designation</label>
                <input
                  type="text"
                  value={editingDo.designation}
                  onChange={(e) => setEditingDo({ ...editingDo, designation: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Depot Name</label>
                <input
                  type="text"
                  value={editingDo.depot}
                  onChange={(e) => setEditingDo({ ...editingDo, depot: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Contact No</label>
                <input
                  type="tel"
                  className="mono"
                  value={editingDo.phone}
                  onChange={(e) => setEditingDo({ ...editingDo, phone: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={editingDo.email}
                  onChange={(e) => setEditingDo({ ...editingDo, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Helpline Email Routing</label>
                <select
                  value={editingDo.emailRole}
                  onChange={(e) =>
                    setEditingDo({ ...editingDo, emailRole: e.target.value as DepotOfficer['emailRole'] })
                  }
                >
                  <option value="to">Primary Recipient (To)</option>
                  <option value="cc">Copy (Cc)</option>
                  <option value="none">Do not include in Helpline mail</option>
                </select>
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontWeight: 600, fontSize: 13.5 }}>
              <input
                type="checkbox"
                checked={editingDo.showOnTrem}
                onChange={(e) => setEditingDo({ ...editingDo, showOnTrem: e.target.checked })}
              />
              Show on TREM Emergency Card
            </label>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-ghost" onClick={() => setEditingDo(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (!editingDo.name.trim()) {
                    showToast('Depot Officer name is required.', true);
                    return;
                  }
                  const nextList = isNewModal
                    ? [editingDo, ...master.depotOfficers]
                    : master.depotOfficers.map((d) => (d.id === editingDo.id ? editingDo : d));
                  onUpdateMaster({ ...master, depotOfficers: nextList });
                  setEditingDo(null);
                  showToast('Depot Officer saved.');
                }}
              >
                Save Depot Officer
              </button>
            </div>
          </div>
        </div>
      )}

      {editingTl && (
        <div className="modal-backdrop" onClick={() => setEditingTl(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">{isNewModal ? 'Add Tank Lorry' : 'Edit Tank Lorry'}</h3>
            <div className="field-row cols-2" style={{ marginTop: 14 }}>
              <div className="field">
                <label>Tank Lorry No</label>
                <input
                  type="text"
                  className="mono"
                  value={editingTl.tlNumber}
                  onChange={(e) => setEditingTl({ ...editingTl, tlNumber: e.target.value.toUpperCase() })}
                />
              </div>
              <div className="field">
                <label>Vendor Code (VC)</label>
                <input
                  type="text"
                  className="mono"
                  value={editingTl.vc}
                  onChange={(e) => setEditingTl({ ...editingTl, vc: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Transporter Name</label>
                <input
                  type="text"
                  list="tr-names-list"
                  value={editingTl.transporterName}
                  onChange={(e) => setEditingTl({ ...editingTl, transporterName: e.target.value })}
                />
                <datalist id="tr-names-list">
                  {master.transporters.map((tr) => (
                    <option key={tr.id} value={tr.name} />
                  ))}
                </datalist>
              </div>
              <div className="field">
                <label>Capacity (KL)</label>
                <input
                  type="number"
                  value={editingTl.capacityKl}
                  onChange={(e) => setEditingTl({ ...editingTl, capacityKl: Number(e.target.value) })}
                />
              </div>
              <div className="field">
                <label>Transporter Contact No</label>
                <input
                  type="tel"
                  className="mono"
                  value={editingTl.phone}
                  onChange={(e) => setEditingTl({ ...editingTl, phone: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Transporter Email</label>
                <input
                  type="email"
                  value={editingTl.email}
                  onChange={(e) => setEditingTl({ ...editingTl, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Status</label>
                <select
                  value={editingTl.status}
                  onChange={(e) => setEditingTl({ ...editingTl, status: e.target.value as TankLorry['status'] })}
                >
                  <option value="Active">Active</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Blocked">Blocked</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-ghost" onClick={() => setEditingTl(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (!editingTl.tlNumber.trim()) {
                    showToast('Tank Lorry number is required.', true);
                    return;
                  }
                  const nextList = isNewModal
                    ? [editingTl, ...master.tankLorries]
                    : master.tankLorries.map((t) => (t.id === editingTl.id ? editingTl : t));
                  onUpdateMaster({ ...master, tankLorries: nextList });
                  setEditingTl(null);
                  showToast('Tank Lorry saved.');
                }}
              >
                Save Tank Lorry
              </button>
            </div>
          </div>
        </div>
      )}

      {editingTr && (
        <div className="modal-backdrop" onClick={() => setEditingTr(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="section-title">{isNewModal ? 'Add Transporter' : 'Edit Transporter'}</h3>
            <div className="field-row cols-2" style={{ marginTop: 14 }}>
              <div className="field">
                <label>Vendor Code (VC)</label>
                <input
                  type="text"
                  className="mono"
                  value={editingTr.vc}
                  onChange={(e) => setEditingTr({ ...editingTr, vc: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Transporter Name</label>
                <input
                  type="text"
                  value={editingTr.name}
                  onChange={(e) => setEditingTr({ ...editingTr, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Contact No</label>
                <input
                  type="tel"
                  className="mono"
                  value={editingTr.phone}
                  onChange={(e) => setEditingTr({ ...editingTr, phone: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  type="email"
                  value={editingTr.email}
                  onChange={(e) => setEditingTr({ ...editingTr, email: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Address</label>
                <input
                  type="text"
                  value={editingTr.address}
                  onChange={(e) => setEditingTr({ ...editingTr, address: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Status</label>
                <select
                  value={editingTr.status}
                  onChange={(e) => setEditingTr({ ...editingTr, status: e.target.value as Transporter['status'] })}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button type="button" className="btn-ghost" onClick={() => setEditingTr(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  if (!editingTr.name.trim()) {
                    showToast('Transporter name is required.', true);
                    return;
                  }
                  const nextList = isNewModal
                    ? [editingTr, ...master.transporters]
                    : master.transporters.map((tr) => (tr.id === editingTr.id ? editingTr : tr));
                  onUpdateMaster({ ...master, transporters: nextList });
                  setEditingTr(null);
                  showToast('Transporter saved.');
                }}
              >
                Save Transporter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
