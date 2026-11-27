import React, { useMemo, useState } from 'react';
import { Mail, MapPin, Navigation, Phone, Search, UserCheck } from 'lucide-react';
import { t } from '../data/i18n';
import { AppLanguage, MasterDataStore, RetailOutlet } from '../types';

interface RODetailsViewProps {
  lang: AppLanguage;
  master: MasterDataStore;
}

export const RODetailsView: React.FC<RODetailsViewProps> = ({ lang, master }) => {
  const [query, setQuery] = useState('');
  const [officeFilter, setOfficeFilter] = useState('ALL');
  const [officerFilter, setOfficerFilter] = useState('ALL');
  const [selectedRo, setSelectedRo] = useState<RetailOutlet | null>(master.ros[0] || null);

  const salesOffices = useMemo(
    () => Array.from(new Set(master.ros.map((r) => r.salesOffice).filter(Boolean))).sort(),
    [master.ros]
  );

  const salesOfficersList = useMemo(
    () => Array.from(new Set(master.ros.map((r) => r.salesOfficer).filter(Boolean))).sort(),
    [master.ros]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return master.ros.filter((r) => {
      if (officeFilter !== 'ALL' && r.salesOffice !== officeFilter) return false;
      if (officerFilter !== 'ALL' && r.salesOfficer !== officerFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.customerCode.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.district.toLowerCase().includes(q) ||
        r.salesOfficer.toLowerCase().includes(q)
      );
    });
  }, [master.ros, query, officeFilter, officerFilter]);

  const linkedSo = useMemo(() => {
    if (!selectedRo?.salesOfficer) return null;
    return master.salesOfficers.find(
      (s) => s.name.trim().toLowerCase() === selectedRo.salesOfficer.trim().toLowerCase()
    );
  }, [selectedRo, master.salesOfficers]);

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <h2 className="section-title">{t(lang, 'roDetails')}</h2>
        <p className="section-sub">
          Search across {master.ros.length} Retail Outlets. Tap any RO to view Dealer &amp; Sales Officer contacts, RTKM, and Google Maps navigation.
        </p>

        <div className="field-row cols-3" style={{ marginBottom: 0 }}>
          <div className="field">
            <label>Search RO / Code / City</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder={t(lang, 'searchRoPlaceholder')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label>Territory (Sales Office)</label>
            <select value={officeFilter} onChange={(e) => setOfficeFilter(e.target.value)}>
              <option value="ALL">All Territories ({master.ros.length})</option>
              {salesOffices.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Sales Officer</label>
            <select value={officerFilter} onChange={(e) => setOfficerFilter(e.target.value)}>
              <option value="ALL">All Sales Officers</option>
              {salesOfficersList.map((so) => (
                <option key={so} value={so}>
                  {so}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="split-layout">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div
            style={{
              padding: '12px 16px',
              background: 'var(--surface-alt)',
              borderBottom: '1px solid var(--line)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--brand-blue-deep)' }}>
              <Search size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Showing {Math.min(filtered.length, 60)} of {filtered.length} ROs
            </span>
            {filtered.length > 60 && (
              <span style={{ fontSize: 11.5, color: 'var(--ink-faint)' }}>Refine search to narrow results</span>
            )}
          </div>

          <div style={{ maxHeight: 540, overflowY: 'auto' }}>
            {filtered.slice(0, 60).map((ro) => {
              const active = selectedRo?.id === ro.id;
              return (
                <div
                  key={ro.id}
                  onClick={() => setSelectedRo(ro)}
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--surface-alt)',
                    cursor: 'pointer',
                    background: active ? '#EBF5FB' : 'transparent',
                    borderLeft: active ? '4px solid var(--brand-blue)' : '4px solid transparent'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: 14, color: 'var(--brand-blue-deep)' }}>{ro.name}</strong>
                    <span className="pill local" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                      {ro.customerCode}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 3 }}>
                    {ro.city}, {ro.district} · {ro.salesArea} · RTKM: <strong>{ro.rtkm} km</strong>
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div style={{ padding: 28, textAlign: 'center', color: 'var(--ink-faint)' }}>
                No Retail Outlets match your filter.
              </div>
            )}
          </div>
        </div>

        <div>
          {selectedRo ? (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
                <div>
                  <span className="slip-id">CUSTOMER CODE: {selectedRo.customerCode}</span>
                  <h3 className="section-title" style={{ marginTop: 2 }}>
                    {selectedRo.name}
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--ink-soft)' }}>
                    {selectedRo.salesOffice} · {selectedRo.salesArea} (Grp {selectedRo.salesGroup})
                  </p>
                </div>
                <span className="status-badge approved">{selectedRo.rtkm} km RTKM</span>
              </div>

              <div
                style={{
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 9,
                  background: 'var(--surface-alt)',
                  border: '1px solid var(--line)',
                  fontSize: 13
                }}
              >
                <div style={{ fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={15} color="var(--brand-blue)" /> Address
                </div>
                <div>
                  {[selectedRo.address1, selectedRo.address2, selectedRo.city, selectedRo.district]
                    .filter(Boolean)
                    .join(', ')}
                  {selectedRo.postCode ? ` - ${selectedRo.postCode}` : ''}
                </div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5, color: 'var(--ink-faint)', marginTop: 6 }}>
                  GPS: {selectedRo.lat}, {selectedRo.lng}
                </div>
              </div>

              <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
                <div
                  style={{
                    padding: 12,
                    borderRadius: 9,
                    border: '1px solid var(--line)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap'
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-faint)', fontWeight: 600 }}>DEALER CONTACTS</div>
                    <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>
                      {selectedRo.mobile1 || 'N/A'}
                      {selectedRo.mobile2 && selectedRo.mobile2 !== selectedRo.mobile1 ? ` / ${selectedRo.mobile2}` : ''}
                    </div>
                    {selectedRo.email && (
                      <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>{selectedRo.email}</div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {selectedRo.mobile1 && (
                      <a href={`tel:${selectedRo.mobile1}`} className="btn-primary btn-sm">
                        <Phone size={14} /> {t(lang, 'call')}
                      </a>
                    )}
                    {selectedRo.email && (
                      <a href={`mailto:${selectedRo.email}`} className="btn-ghost btn-sm">
                        <Mail size={14} /> Email
                      </a>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    padding: 12,
                    borderRadius: 9,
                    border: '1px solid var(--line)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap'
                  }}
                >
                  <div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-faint)', fontWeight: 600 }}>
                      <UserCheck size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      SALES OFFICER
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14, marginTop: 2 }}>
                      {selectedRo.salesOfficer || 'Not Assigned'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>
                      {linkedSo?.mobile ? `Mob: ${linkedSo.mobile}` : 'Phone not set (update in Admin)'}
                      {linkedSo?.email ? ` · ${linkedSo.email}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {linkedSo?.mobile && (
                      <a href={`tel:${linkedSo.mobile}`} className="btn-primary btn-sm">
                        <Phone size={14} /> {t(lang, 'call')}
                      </a>
                    )}
                    {linkedSo?.email && (
                      <a href={`mailto:${linkedSo.email}`} className="btn-ghost btn-sm">
                        <Mail size={14} /> Email
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {selectedRo.lat !== 0 && selectedRo.lng !== 0 && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selectedRo.lat},${selectedRo.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ width: '100%', marginTop: 16 }}
                >
                  <Navigation size={16} /> {t(lang, 'navigateMaps')}
                </a>
              )}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', color: 'var(--ink-faint)' }}>
              Select a Retail Outlet from the list to view full details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
