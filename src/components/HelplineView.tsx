import React, { useMemo, useState } from 'react';
import { Copy, ImagePlus, KeyRound, Mail, MessageCircle, ShieldAlert, Trash2, Users } from 'lucide-react';
import {
  DepotOfficer,
  DhcRequestRecord,
  HelplineFormType,
  MasterDataStore,
  RetailOutlet,
  TankLorry
} from '../types';
import { nextRequestId } from '../services/storage';
import { AutocompleteInput, AutocompleteOption } from './AutocompleteInput';

interface HelplineViewProps {
  master: MasterDataStore;
  depotName: string;
  whatsappNumber: string;
  onSaveDhc: (rec: Omit<DhcRequestRecord, 'id'>) => Promise<void>;
  showToast: (msg: string, err?: boolean) => void;
}

const HELPLINE_TABS: { id: HelplineFormType; label: string; prefix: string; icon: React.ReactNode }[] = [
  { id: 'dhc', label: 'Driver & Helper Change', prefix: 'DHC', icon: <Users size={15} /> },
  { id: 'em', label: 'EM Lock Opening', prefix: 'EML', icon: <KeyRound size={15} /> },
  { id: 'iris', label: 'IRIS Block Removal', prefix: 'IRB', icon: <ShieldAlert size={15} /> }
];

const IRIS_BLOCK_TYPES = [
  'Power Disconnect',
  'VTS Offline',
  'Route Deviation',
  'Night Driving',
  'Unauthorized Stoppage',
  'No Halt Zone',
  'VTS Tampering',
  'Over Speed Violation'
];

export const HelplineView: React.FC<HelplineViewProps> = ({
  master,
  depotName,
  whatsappNumber,
  onSaveDhc,
  showToast
}) => {
  const [formType, setFormType] = useState<HelplineFormType>('dhc');

  // Common fields
  const [transporterName, setTransporterName] = useState('');
  const [dealerName, setDealerName] = useState('');
  const [tlNumber, setTlNumber] = useState('');
  const [requestorName, setRequestorName] = useState('');
  const [currentLocation, setCurrentLocation] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [reason, setReason] = useState('');

  // DHC
  const [driverChangeEnabled, setDriverChangeEnabled] = useState(false);
  const [driverName, setDriverName] = useState('');
  const [driverPassNumber, setDriverPassNumber] = useState('');
  const [helperChangeEnabled, setHelperChangeEnabled] = useState(false);
  const [helperName, setHelperName] = useState('');
  const [helperPassNumber, setHelperPassNumber] = useState('');

  // IRIS
  const [blockType, setBlockType] = useState('');
  const [irisPhotoName, setIrisPhotoName] = useState('');
  const [irisPhotoDataUrl, setIrisPhotoDataUrl] = useState('');

  const tlOptions = useMemo<AutocompleteOption<TankLorry>[]>(
    () =>
      master.tankLorries.map((tl) => ({
        key: tl.id,
        label: tl.tlNumber,
        sublabel: `${tl.transporterName} · ${tl.capacityKl} KL`,
        data: tl
      })),
    [master.tankLorries]
  );

  const roOptions = useMemo<AutocompleteOption<RetailOutlet>[]>(
    () =>
      master.ros.map((ro) => ({
        key: ro.id,
        label: `${ro.name} (${ro.customerCode})`,
        sublabel: `${ro.city}, ${ro.district}`,
        data: ro
      })),
    [master.ros]
  );

  const toEmails = useMemo(
    () =>
      master.depotOfficers
        .filter((o: DepotOfficer) => o.emailRole === 'to' && o.email)
        .map((o) => o.email)
        .join(', '),
    [master.depotOfficers]
  );

  const ccEmails = useMemo(
    () =>
      master.depotOfficers
        .filter((o: DepotOfficer) => o.emailRole === 'cc' && o.email)
        .map((o) => o.email)
        .join(', '),
    [master.depotOfficers]
  );

  const handleTlInput = (val: string) => {
    const upper = val.toUpperCase();
    setTlNumber(upper);
    const match = master.tankLorries.find((t) => t.tlNumber.toUpperCase() === upper.trim());
    if (match) setTransporterName(match.transporterName);
  };

  const handleIrisPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIrisPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setIrisPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const isValid = useMemo(() => {
    const phoneDigits = contactNumber.replace(/\D/g, '');
    if (contactNumber.trim() && phoneDigits.length !== 10) return false;

    if (formType === 'dhc') {
      if (!transporterName.trim() || !tlNumber.trim() || !reason.trim()) return false;
      if (!driverChangeEnabled && !helperChangeEnabled) return false;
      if (driverChangeEnabled && (!driverName.trim() || !driverPassNumber.trim())) return false;
      if (helperChangeEnabled && (!helperName.trim() || !helperPassNumber.trim())) return false;
      return true;
    }
    if (formType === 'em') {
      return !!(requestorName.trim() && transporterName.trim() && tlNumber.trim() && reason.trim());
    }
    return !!(transporterName.trim() && tlNumber.trim() && blockType.trim() && reason.trim());
  }, [
    formType,
    transporterName,
    tlNumber,
    requestorName,
    contactNumber,
    reason,
    driverChangeEnabled,
    driverName,
    driverPassNumber,
    helperChangeEnabled,
    helperName,
    helperPassNumber,
    blockType
  ]);

  const slipRows = useMemo(() => {
    const rows: [string, string][] = [];
    if (formType === 'dhc') {
      if (transporterName) rows.push(['Transporter Name', transporterName]);
      if (dealerName) rows.push(['Dealer Name', dealerName]);
      if (tlNumber) rows.push(['TL Number', tlNumber]);
      if (driverChangeEnabled && driverName) rows.push(['New Driver Name', driverName]);
      if (driverChangeEnabled && driverPassNumber) rows.push(['Driver Pass No.', driverPassNumber]);
      if (helperChangeEnabled && helperName) rows.push(['New Helper Name', helperName]);
      if (helperChangeEnabled && helperPassNumber) rows.push(['Helper Pass No.', helperPassNumber]);
      if (reason) rows.push(['Reason', reason]);
    } else if (formType === 'em') {
      if (requestorName) rows.push(['Requestor Name', requestorName]);
      if (transporterName) rows.push(['Transporter Name', transporterName]);
      if (tlNumber) rows.push(['TL Number', tlNumber]);
      if (currentLocation) rows.push(['Current Location', currentLocation]);
      if (contactNumber) rows.push(['Contact Number', contactNumber]);
      if (reason) rows.push(['Reason', reason]);
    } else {
      if (tlNumber) rows.push(['TL Number', tlNumber]);
      if (transporterName) rows.push(['Transporter (Requestor)', transporterName]);
      if (blockType) rows.push(['Block Type', blockType]);
      if (reason) rows.push(['Reason / Justification', reason]);
      if (irisPhotoName) rows.push(['Photo Attachment', irisPhotoName]);
    }
    return rows;
  }, [
    formType,
    transporterName,
    dealerName,
    tlNumber,
    driverChangeEnabled,
    driverName,
    driverPassNumber,
    helperChangeEnabled,
    helperName,
    helperPassNumber,
    reason,
    requestorName,
    currentLocation,
    contactNumber,
    blockType,
    irisPhotoName
  ]);

  const buildEmailContent = (reqId: string) => {
    const tabMeta = HELPLINE_TABS.find((t) => t.id === formType)!;
    const dateStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const lines: string[] = ['Dear Sir,', ''];

    if (formType === 'dhc') {
      lines.push('We request you to kindly allow the change of Driver/Helper for the below Tank Lorry:', '');
      lines.push(`Transporter Name: ${transporterName.trim()}`);
      if (dealerName.trim()) lines.push(`Dealer Name: ${dealerName.trim()}`);
      lines.push(`Tank Lorry No.: ${tlNumber.trim()}`);
      if (driverChangeEnabled) {
        lines.push(`New Driver Name: ${driverName.trim()}`);
        lines.push(`Driver Pass No.: ${driverPassNumber.trim()}`);
      }
      if (helperChangeEnabled) {
        lines.push(`New Helper Name: ${helperName.trim()}`);
        lines.push(`Helper Pass No.: ${helperPassNumber.trim()}`);
      }
      lines.push(`Reason for Change: ${reason.trim()}`);
      lines.push(
        '',
        'We hereby take full responsibility for the above Driver/Helper change and for any incident, loss, or issue arising due to the same.',
        '',
        'Regards,',
        transporterName.trim()
      );
    } else if (formType === 'em') {
      lines.push('We request you to kindly allow the opening of the EM Lock for the below Tank Lorry:', '');
      lines.push(`Requestor Name: ${requestorName.trim()}`);
      lines.push(`Transporter Name: ${transporterName.trim()}`);
      lines.push(`Tank Lorry No.: ${tlNumber.trim()}`);
      if (currentLocation.trim()) lines.push(`Current Location: ${currentLocation.trim()}`);
      if (contactNumber.trim()) lines.push(`Contact Number: ${contactNumber.trim()}`);
      lines.push(`Reason: ${reason.trim()}`, '', 'Regards,', requestorName.trim(), transporterName.trim());
    } else {
      lines.push(`We request you to kindly remove the ${blockType} placed on the below Tank Lorry in IRIS:`, '');
      lines.push(`Tank Lorry No.: ${tlNumber.trim()}`);
      lines.push(`Transporter Name (Requestor): ${transporterName.trim()}`);
      lines.push(`Block Type: ${blockType}`);
      lines.push(`Reason / Justification: ${reason.trim()}`);
      if (irisPhotoName) {
        lines.push(`Photo Attachment: ${irisPhotoName} (please attach photo in email/WhatsApp)`);
      }
      lines.push('', 'Regards,', transporterName.trim());
    }

    lines.push('', `Reference ID: ${reqId}`, `Submitted: ${dateStr}`);
    const subjectKey = tlNumber.trim();
    return {
      to: toEmails,
      cc: ccEmails,
      subject: `${tabMeta.label}${subjectKey ? ' – ' + subjectKey : ''} [${reqId}]`,
      body: lines.join('\n')
    };
  };

  const resetActiveForm = () => {
    setReason('');
    setDriverChangeEnabled(false);
    setDriverName('');
    setDriverPassNumber('');
    setHelperChangeEnabled(false);
    setHelperName('');
    setHelperPassNumber('');
    setCurrentLocation('');
    setBlockType('');
    setIrisPhotoName('');
    setIrisPhotoDataUrl('');
  };

  const commitRequest = async (): Promise<{ reqId: string; email: ReturnType<typeof buildEmailContent> } | null> => {
    if (!isValid) {
      showToast('Please complete all required fields accurately (check 10-digit mobile if entered).', true);
      return null;
    }
    const tabMeta = HELPLINE_TABS.find((t) => t.id === formType)!;
    const reqId = await nextRequestId(tabMeta.prefix);
    const email = buildEmailContent(reqId);

    if (formType === 'dhc') {
      const parts = [
        driverChangeEnabled ? `Driver → ${driverName.trim()}` : '',
        helperChangeEnabled ? `Helper → ${helperName.trim()}` : ''
      ].filter(Boolean);
      await onSaveDhc({
        reqId,
        transporter: transporterName.trim(),
        dealerName: dealerName.trim(),
        tlNumber: tlNumber.trim().toUpperCase(),
        change: parts.join(' · ') || '—',
        reason: reason.trim(),
        status: 'pending',
        createdAt: Date.now()
      });
    }

    return { reqId, email };
  };

  const handleOpenEmail = async () => {
    const res = await commitRequest();
    if (!res) return;
    const mailto = `mailto:${encodeURIComponent(res.email.to)}?cc=${encodeURIComponent(res.email.cc)}&subject=${encodeURIComponent(res.email.subject)}&body=${encodeURIComponent(res.email.body)}`;
    window.location.href = mailto;
    showToast(`Opening email app… (${res.reqId})`);
    resetActiveForm();
  };

  const handleCopy = async () => {
    const res = await commitRequest();
    if (!res) return;
    const full = `To: ${res.email.to}\nCc: ${res.email.cc}\nSubject: ${res.email.subject}\n\n${res.email.body}`;
    try {
      await navigator.clipboard.writeText(full);
      showToast(`Copied request details (${res.reqId})`);
      resetActiveForm();
    } catch {
      showToast('Clipboard blocked — please use Email or WhatsApp.', true);
    }
  };

  const handleWhatsapp = async () => {
    const res = await commitRequest();
    if (!res) return;
    const text = `*${res.email.subject}*\n\n${res.email.body}`;
    const num = whatsappNumber.replace(/\D/g, '');
    const url = num
      ? `https://wa.me/${num}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener');
    showToast(`Saved (${res.reqId}) & opening WhatsApp…`);
    resetActiveForm();
  };

  const currentTab = HELPLINE_TABS.find((t) => t.id === formType)!;

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {HELPLINE_TABS.map((tb) => (
          <button
            key={tb.id}
            type="button"
            className={`tab ${formType === tb.id ? 'active' : ''}`}
            onClick={() => setFormType(tb.id)}
          >
            {tb.icon}
            <span>{tb.label}</span>
          </button>
        ))}
      </div>

      <div className="split-layout">
        <div className="card">
          <h2 className="section-title">{currentTab.label}</h2>
          <p className="section-sub">
            {depotName} Request Desk · Auto-fills from Master Data and generates a traceable slip for Depot Officers.
          </p>

          {formType === 'dhc' && (
            <>
              <div className="field-row cols-2">
                <AutocompleteInput
                  label="Tank Lorry (TL) Number"
                  required
                  mono
                  placeholder="e.g. MH13EP5002"
                  value={tlNumber}
                  onChangeText={handleTlInput}
                  options={tlOptions}
                  onSelect={(opt) => {
                    setTlNumber(opt.data.tlNumber);
                    setTransporterName(opt.data.transporterName);
                  }}
                />
                <div className="field">
                  <label>
                    Transporter Name <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    value={transporterName}
                    onChange={(e) => setTransporterName(e.target.value)}
                    placeholder="Auto-filled or type name"
                  />
                </div>
              </div>

              <div className="field-row">
                <AutocompleteInput
                  label="Dealer / RO Name"
                  optionalTag="Optional"
                  placeholder="Search RO if dedicated"
                  value={dealerName}
                  onChangeText={setDealerName}
                  options={roOptions}
                  onSelect={(opt) => setDealerName(`${opt.data.name} (${opt.data.customerCode})`)}
                />
              </div>

              <div className={`subblock ${driverChangeEnabled ? 'open' : ''}`}>
                <div className="subblock-head">
                  <label>
                    <input
                      type="checkbox"
                      checked={driverChangeEnabled}
                      onChange={(e) => setDriverChangeEnabled(e.target.checked)}
                    />
                    Change Driver
                  </label>
                </div>
                {driverChangeEnabled && (
                  <div className="field-row cols-2" style={{ marginTop: 12, marginBottom: 0 }}>
                    <div className="field">
                      <label>
                        New Driver Name <span className="req">*</span>
                      </label>
                      <input type="text" value={driverName} onChange={(e) => setDriverName(e.target.value)} />
                    </div>
                    <div className="field">
                      <label>
                        Driver Pass Number <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        className="mono"
                        value={driverPassNumber}
                        onChange={(e) => setDriverPassNumber(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className={`subblock ${helperChangeEnabled ? 'open' : ''}`}>
                <div className="subblock-head">
                  <label>
                    <input
                      type="checkbox"
                      checked={helperChangeEnabled}
                      onChange={(e) => setHelperChangeEnabled(e.target.checked)}
                    />
                    Change Helper
                  </label>
                </div>
                {helperChangeEnabled && (
                  <div className="field-row cols-2" style={{ marginTop: 12, marginBottom: 0 }}>
                    <div className="field">
                      <label>
                        New Helper Name <span className="req">*</span>
                      </label>
                      <input type="text" value={helperName} onChange={(e) => setHelperName(e.target.value)} />
                    </div>
                    <div className="field">
                      <label>
                        Helper Pass Number <span className="req">*</span>
                      </label>
                      <input
                        type="text"
                        className="mono"
                        value={helperPassNumber}
                        onChange={(e) => setHelperPassNumber(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="field-row">
                <div className="field">
                  <label>
                    Reason for Change <span className="req">*</span>
                  </label>
                  <textarea value={reason} onChange={(e) => setReason(e.target.value)} />
                </div>
              </div>
            </>
          )}

          {formType === 'em' && (
            <>
              <div className="field-row cols-2">
                <div className="field">
                  <label>
                    Requestor Name <span className="req">*</span>
                  </label>
                  <input type="text" value={requestorName} onChange={(e) => setRequestorName(e.target.value)} />
                </div>
                <AutocompleteInput
                  label="Tank Lorry Number"
                  required
                  mono
                  placeholder="e.g. MH13EP5002"
                  value={tlNumber}
                  onChangeText={handleTlInput}
                  options={tlOptions}
                  onSelect={(opt) => {
                    setTlNumber(opt.data.tlNumber);
                    setTransporterName(opt.data.transporterName);
                  }}
                />
              </div>

              <div className="field-row cols-2">
                <div className="field">
                  <label>
                    Transporter Name <span className="req">*</span>
                  </label>
                  <input type="text" value={transporterName} onChange={(e) => setTransporterName(e.target.value)} />
                </div>
                <div className="field">
                  <label>
                    Current Location <span className="opt-tag">Optional</span>
                  </label>
                  <input type="text" value={currentLocation} onChange={(e) => setCurrentLocation(e.target.value)} />
                </div>
              </div>

              <div className="field-row cols-2">
                <div className="field">
                  <label>
                    Contact Number <span className="opt-tag">Optional</span>
                  </label>
                  <input
                    type="tel"
                    className="mono"
                    placeholder="10-digit mobile"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label>
                    Reason <span className="req">*</span>
                  </label>
                  <textarea value={reason} onChange={(e) => setReason(e.target.value)} />
                </div>
              </div>
            </>
          )}

          {formType === 'iris' && (
            <>
              <div className="field-row cols-2">
                <AutocompleteInput
                  label="Tank Lorry Number"
                  required
                  mono
                  placeholder="e.g. MH13EP5002"
                  value={tlNumber}
                  onChangeText={handleTlInput}
                  options={tlOptions}
                  onSelect={(opt) => {
                    setTlNumber(opt.data.tlNumber);
                    setTransporterName(opt.data.transporterName);
                  }}
                />
                <div className="field">
                  <label>
                    Transporter (Requestor) <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    value={transporterName}
                    onChange={(e) => setTransporterName(e.target.value)}
                    placeholder="Auto-fetched from TL Master"
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label>
                    Block Type <span className="req">*</span>
                  </label>
                  <select value={blockType} onChange={(e) => setBlockType(e.target.value)}>
                    <option value="">Select block type</option>
                    {IRIS_BLOCK_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label>
                    Reason / Justification <span className="req">*</span>
                  </label>
                  <textarea
                    placeholder="Explain the justification for removing this IRIS block…"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label>
                    Photo Attachment <span className="opt-tag">Optional</span>
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <label
                      className="btn-ghost btn-sm"
                      style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <ImagePlus size={15} /> {irisPhotoName ? 'Change Photo' : 'Attach Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={handleIrisPhotoChange}
                      />
                    </label>
                    {irisPhotoName && (
                      <button
                        type="button"
                        className="btn-danger btn-sm"
                        onClick={() => {
                          setIrisPhotoName('');
                          setIrisPhotoDataUrl('');
                        }}
                      >
                        <Trash2 size={14} /> Remove ({irisPhotoName})
                      </button>
                    )}
                  </div>
                  {irisPhotoDataUrl && (
                    <img
                      src={irisPhotoDataUrl}
                      alt="IRIS Attachment Preview"
                      style={{
                        marginTop: 8,
                        maxHeight: 140,
                        maxWidth: '100%',
                        borderRadius: 8,
                        border: '1px solid var(--line)',
                        objectFit: 'contain'
                      }}
                    />
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <aside>
          <div className="slip">
            <div className={`slip-stamp ${isValid ? 'ready' : ''}`}>{isValid ? 'READY' : 'DRAFT'}</div>
            <div className="slip-head">
              <span className="slip-id">REQ-{currentTab.prefix}-····</span>
              <span className="slip-type">{currentTab.label}</span>
            </div>

            {slipRows.length === 0 ? (
              <p style={{ fontSize: 12.5, color: 'var(--ink-faint)', fontStyle: 'italic' }}>
                Fill in the form to build the request summary…
              </p>
            ) : (
              <dl style={{ margin: '0 0 12px' }}>
                {slipRows.map(([k, v]) => (
                  <div key={k} className="slip-row">
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div style={{ borderTop: '1px dashed var(--line-strong)', paddingTop: 10, fontSize: 11.5, color: 'var(--ink-soft)' }}>
              <div>
                <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-faint)' }}>TO:</strong>{' '}
                {toEmails || 'Configure in Admin → Depot Officers'}
              </div>
              {ccEmails && (
                <div style={{ marginTop: 3 }}>
                  <strong style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-faint)' }}>CC:</strong> {ccEmails}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            <button type="button" className="btn-primary" onClick={handleOpenEmail}>
              <Mail size={16} /> Open Pre-filled Email
            </button>
            <button type="button" className="btn-whatsapp" onClick={handleWhatsapp}>
              <MessageCircle size={16} /> Share via WhatsApp
            </button>
            <button type="button" className="btn-ghost" onClick={handleCopy}>
              <Copy size={16} /> Copy Details
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
