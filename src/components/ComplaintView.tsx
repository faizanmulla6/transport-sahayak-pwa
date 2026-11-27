import React, { useMemo, useState } from 'react';
import { Mail, MessageCircle, Send } from 'lucide-react';
import { COMPLAINT_CATEGORIES, t } from '../data/i18n';
import {
  AppLanguage,
  ComplaintRecord,
  DepotOfficer,
  MasterDataStore,
  RetailOutlet,
  TankLorry
} from '../types';
import { AutocompleteInput, AutocompleteOption } from './AutocompleteInput';

interface ComplaintViewProps {
  lang: AppLanguage;
  master: MasterDataStore;
  whatsappNumber: string;
  onSubmitComplaint: (data: Omit<ComplaintRecord, 'id' | 'reqId' | 'createdAt' | 'status'>) => Promise<ComplaintRecord>;
  showToast: (msg: string, err?: boolean) => void;
}

export function formatWhatsAppComplaintMessage(params: {
  roCode?: string;
  roName: string;
  salesOfficer: string;
  tlNumber: string;
  transporterName: string;
  category: string;
  description: string;
}): string {
  const roDisplay = params.roCode ? `${params.roCode}-${params.roName}` : params.roName;
  const officerDisplay = params.salesOfficer.trim() || 'N/A';
  const transporterDisplay = params.transporterName.trim() || 'N/A';
  const descDisplay = params.description.trim() || '—';

  return [
    '🚨 *TRANSPORTER COMPLAINT*',
    '',
    `⛽ *RO Name:* ${roDisplay}`,
    '',
    `👮 *Officer:* ${officerDisplay}`,
    '--------------------------------    ',
    `🚚 *Vehicle:* ${params.tlNumber.trim().toUpperCase()}`,
    '',
    `👤 *Transporter:* ${transporterDisplay}`,
    '-------------------------------- ',
    `⚠️ *Issue:* ${params.category}`,
    '',
    `📝 *Description:* ${descDisplay}`,
    '',
    '--------------------------------'
  ].join('\n');
}

export const ComplaintView: React.FC<ComplaintViewProps> = ({
  lang,
  master,
  whatsappNumber,
  onSubmitComplaint,
  showToast
}) => {
  const [reporterName, setReporterName] = useState('');
  const [tlNumber, setTlNumber] = useState('');
  const [transporterName, setTransporterName] = useState('');
  const [roSearch, setRoSearch] = useState('');
  const [selectedRo, setSelectedRo] = useState<RetailOutlet | null>(null);
  const [salesOfficer, setSalesOfficer] = useState('');
  const [categoryId, setCategoryId] = useState(COMPLAINT_CATEGORIES[0].id);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const tlOptions = useMemo<AutocompleteOption<TankLorry>[]>(
    () =>
      master.tankLorries.map((tl) => ({
        key: tl.id,
        label: tl.tlNumber,
        sublabel: `${tl.transporterName} · ${tl.capacityKl} KL · VC ${tl.vc}`,
        data: tl
      })),
    [master.tankLorries]
  );

  const roOptions = useMemo<AutocompleteOption<RetailOutlet>[]>(
    () =>
      master.ros.map((ro) => ({
        key: ro.id,
        label: `${ro.customerCode}-${ro.name}`,
        sublabel: `${ro.city}, ${ro.district} · SO: ${ro.salesOfficer || 'N/A'}`,
        data: ro
      })),
    [master.ros]
  );

  const selectedCatObj = COMPLAINT_CATEGORIES.find((c) => c.id === categoryId) || COMPLAINT_CATEGORIES[0];
  const categoryText = selectedCatObj[lang] || selectedCatObj.en;

  const handleTlTextChange = (val: string) => {
    const upper = val.toUpperCase();
    setTlNumber(upper);
    const exact = master.tankLorries.find((tl) => tl.tlNumber.toUpperCase() === upper.trim());
    if (exact) {
      setTransporterName(exact.transporterName);
    }
  };

  const validateAndSubmit = async (): Promise<ComplaintRecord | null> => {
    if (!tlNumber.trim()) {
      showToast('Please enter or select a Tank Lorry number.', true);
      return null;
    }
    if (!roSearch.trim() && !selectedRo) {
      showToast('Please select or enter the Retail Outlet.', true);
      return null;
    }
    setSubmitting(true);
    try {
      const saved = await onSubmitComplaint({
        reporterName: reporterName.trim() || 'Driver / Transporter',
        tlNumber: tlNumber.trim().toUpperCase(),
        transporterName: transporterName.trim() || 'Unknown Transporter',
        roCode: selectedRo?.customerCode || '',
        roName: selectedRo?.name || roSearch.trim(),
        salesOfficer: salesOfficer.trim() || selectedRo?.salesOfficer || '',
        category: categoryText,
        description: description.trim()
      });
      return saved;
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setReporterName('');
    setTlNumber('');
    setTransporterName('');
    setRoSearch('');
    setSelectedRo(null);
    setSalesOfficer('');
    setDescription('');
  };

  const handlePortalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const saved = await validateAndSubmit();
    if (!saved) return;
    showToast(`Complaint saved! Ref: ${saved.reqId}`);
    resetForm();
  };

  const handleWhatsapp = async () => {
    const saved = await validateAndSubmit();
    if (!saved) return;
    const msg = formatWhatsAppComplaintMessage({
      roCode: saved.roCode,
      roName: saved.roName,
      salesOfficer: saved.salesOfficer,
      tlNumber: saved.tlNumber,
      transporterName: saved.transporterName,
      category: saved.category,
      description: saved.description
    });
    const num = whatsappNumber.replace(/\D/g, '');
    const url = num
      ? `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener');
    showToast(`Saved (${saved.reqId}) & opening WhatsApp…`);
    resetForm();
  };

  const handleEmail = async () => {
    const saved = await validateAndSubmit();
    if (!saved) return;
    const toList = master.depotOfficers.filter((d: DepotOfficer) => d.emailRole === 'to' && d.email).map((d) => d.email);
    const ccList = master.depotOfficers.filter((d: DepotOfficer) => d.emailRole === 'cc' && d.email).map((d) => d.email);
    const to = toList.join(',');
    const cc = ccList.join(',');
    const roTitle = saved.roCode ? `${saved.roCode}-${saved.roName}` : saved.roName;
    const subject = `TL Complaint - ${saved.tlNumber} at ${roTitle} [${saved.reqId}]`;
    const body = formatWhatsAppComplaintMessage({
      roCode: saved.roCode,
      roName: saved.roName,
      salesOfficer: saved.salesOfficer,
      tlNumber: saved.tlNumber,
      transporterName: saved.transporterName,
      category: saved.category,
      description: saved.description
    }).replace(/\*/g, '');
    window.location.href = `mailto:${encodeURIComponent(to)}?cc=${encodeURIComponent(cc)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast(`Saved (${saved.reqId}) & opening email app…`);
    resetForm();
  };

  const previewMsg = formatWhatsAppComplaintMessage({
    roCode: selectedRo?.customerCode,
    roName: selectedRo?.name || roSearch || 'RO Name',
    salesOfficer: salesOfficer || selectedRo?.salesOfficer || '',
    tlNumber: tlNumber || 'MH00XX0000',
    transporterName: transporterName || 'Transporter Name',
    category: categoryText,
    description
  });

  return (
    <div className="split-layout">
      <form className="card" onSubmit={handlePortalSubmit}>
        <h2 className="section-title">{t(lang, 'fileComplaint')}</h2>
        <p className="section-sub">
          Search a Tank Lorry or Retail Outlet to auto-fill master details, then save to the Depot database or send via WhatsApp / Email.
        </p>

        <div className="field-row cols-2">
          <div className="field">
            <label>
              {t(lang, 'yourName')} <span className="opt-tag">Optional</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Rajesh Patil"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
            />
          </div>

          <AutocompleteInput
            label="Tank Lorry (TL) Number"
            required
            mono
            placeholder={t(lang, 'searchTlPlaceholder')}
            value={tlNumber}
            onChangeText={handleTlTextChange}
            options={tlOptions}
            onSelect={(opt) => {
              setTlNumber(opt.data.tlNumber);
              setTransporterName(opt.data.transporterName);
            }}
          />
        </div>

        <div className="field-row cols-2">
          <div className="field">
            <label>{t(lang, 'transporterName')}</label>
            <input
              type="text"
              placeholder="Auto-filled from TL Master"
              value={transporterName}
              onChange={(e) => setTransporterName(e.target.value)}
            />
          </div>

          <AutocompleteInput
            label="Retail Outlet (RO)"
            required
            placeholder={t(lang, 'searchRoPlaceholder')}
            value={roSearch}
            onChangeText={(val) => {
              setRoSearch(val);
              setSelectedRo(null);
            }}
            options={roOptions}
            onSelect={(opt) => {
              setSelectedRo(opt.data);
              setRoSearch(`${opt.data.customerCode}-${opt.data.name}`);
              setSalesOfficer(opt.data.salesOfficer || '');
            }}
          />
        </div>

        <div className="field-row cols-2">
          <div className="field">
            <label>Sales Officer</label>
            <input
              type="text"
              placeholder="Auto-filled from RO Master"
              value={salesOfficer}
              onChange={(e) => setSalesOfficer(e.target.value)}
            />
          </div>

          <div className="field">
            <label>
              {t(lang, 'category')} <span className="req">*</span>
            </label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c[lang] || c.en}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field-row">
          <div className="field">
            <label>
              {t(lang, 'description')} <span className="opt-tag">Optional</span>
            </label>
            <textarea
              placeholder="Enter arrival time, tank dip details, or remarks…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
          <button type="button" className="btn-whatsapp" disabled={submitting} onClick={handleWhatsapp}>
            <MessageCircle size={16} /> {t(lang, 'sendWhatsapp')}
          </button>
          <button type="submit" className="btn-primary" disabled={submitting}>
            <Send size={16} /> {t(lang, 'submitComplaint')}
          </button>
          <button type="button" className="btn-ghost" disabled={submitting} onClick={handleEmail}>
            <Mail size={16} /> {t(lang, 'sendEmail')}
          </button>
        </div>
      </form>

      <aside className="slip">
        <div className={`slip-stamp ${tlNumber && (selectedRo || roSearch) ? 'ready' : ''}`}>
          {tlNumber && (selectedRo || roSearch) ? 'READY' : 'DRAFT'}
        </div>
        <div className="slip-head">
          <span className="slip-id">WHATSAPP / PORTAL PREVIEW</span>
          <span className="slip-type">Transporter Complaint Slip</span>
        </div>
        <pre
          style={{
            margin: 0,
            whiteSpace: 'pre-wrap',
            fontFamily: 'var(--font-body)',
            fontSize: 12.5,
            lineHeight: 1.55,
            color: 'var(--ink)',
            background: 'var(--surface-alt)',
            padding: 12,
            borderRadius: 8,
            border: '1px solid var(--line)'
          }}
        >
          {previewMsg}
        </pre>
      </aside>
    </div>
  );
};
