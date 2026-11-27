import React from 'react';
import { AlertTriangle, Flame, Mail, Phone, Shield } from 'lucide-react';
import { t } from '../data/i18n';
import { AppLanguage, DepotOfficer } from '../types';

interface TremCardViewProps {
  lang: AppLanguage;
  depotOfficers: DepotOfficer[];
}

export const TremCardView: React.FC<TremCardViewProps> = ({ lang, depotOfficers }) => {
  const emergencyOfficers = depotOfficers.filter((d) => d.showOnTrem);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div className="card" style={{ borderLeft: '6px solid #EA580C', background: '#FFF7ED' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <span className="slip-id" style={{ color: '#C2410C' }}>PETROLEUM CLASS A / B (MS &amp; HSD)</span>
            <h2 className="section-title" style={{ color: '#9A3412' }}>
              <AlertTriangle size={20} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {t(lang, 'emergencyTitle')}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: '#7C2D12' }}>
              Highly Flammable Liquid · Foam or Dry Chemical Powder (DCP) for fire fighting. Keep public 50m away.
            </p>
          </div>
          <div
            style={{
              background: '#fff',
              border: '3px solid #EA580C',
              borderRadius: 12,
              padding: '10px 22px',
              textAlign: 'center'
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10.5, color: '#C2410C', fontWeight: 700 }}>
              {t(lang, 'hazchemCode')}
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 40, fontWeight: 700, color: '#EA580C', lineHeight: 1.1 }}>
              3YE
            </div>
          </div>
        </div>
      </div>

      <div className="card-grid">
        <div className="card">
          <h3 className="section-title" style={{ fontSize: 17, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Shield size={18} color="var(--brand-blue)" /> {t(lang, 'ppeTitle')}
          </h3>
          <ul style={{ paddingLeft: 18, margin: '10px 0 0', lineHeight: 1.8, fontSize: 13.5 }}>
            <li>Safety Helmet &amp; Protective Goggles / Face Shield</li>
            <li>Chemical &amp; Hydrocarbon Resistant Hand Gloves</li>
            <li>Antistatic Safety Shoes</li>
            <li>High-Visibility Flame Retardant Jacket / Clothing</li>
            <li>2 × 9 kg DCP Fire Extinguishers on Tank Lorry</li>
          </ul>
        </div>

        <div className="card">
          <h3 className="section-title" style={{ fontSize: 17, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--danger)' }}>
            <Flame size={18} color="var(--danger)" /> {t(lang, 'fireTitle')}
          </h3>
          <ul style={{ paddingLeft: 18, margin: '10px 0 0', lineHeight: 1.8, fontSize: 13.5 }}>
            <li>Use DCP / Foam / CO₂ Fire Extinguisher only.</li>
            <li><strong>DO NOT</strong> use direct water jet on burning fuel.</li>
            <li>Shut off engine &amp; master electrical switch immediately.</li>
            <li>Stop leaks if safe; contain spillage with sand/earth.</li>
            <li>Evacuate &amp; keep public at least 50 meters away.</li>
          </ul>
        </div>

        <div className="card">
          <h3 className="section-title" style={{ fontSize: 17, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--success)' }}>
            <Phone size={18} color="var(--success)" /> {t(lang, 'emergencyContacts')}
          </h3>

          <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
            {[
              { label: 'Police Control Room', num: '100' },
              { label: 'Fire Brigade', num: '101' },
              { label: 'Ambulance', num: '108' },
              { label: 'National Emergency', num: '112' }
            ].map((c) => (
              <a
                key={c.num}
                href={`tel:${c.num}`}
                className="btn-ghost"
                style={{ justifyContent: 'space-between', minHeight: 40, padding: '8px 12px' }}
              >
                <span>{c.label}</span>
                <strong style={{ fontFamily: 'var(--font-mono)' }}>📞 {c.num}</strong>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title" style={{ fontSize: 17 }}>
          Depot Officers — Emergency &amp; Operations Contacts
        </h3>
        <p className="section-sub">
          Managed dynamically in Admin Panel → Depot Officers.
        </p>

        <div className="card-grid">
          {emergencyOfficers.map((o) => (
            <div
              key={o.id}
              style={{
                border: '1px solid var(--line)',
                borderRadius: 10,
                padding: 14,
                background: 'var(--surface-alt)'
              }}
            >
              <div style={{ fontWeight: 700, color: 'var(--brand-blue-deep)', fontSize: 15 }}>{o.name}</div>
              <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 2 }}>
                {o.designation} · {o.depot}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                {o.phone && (
                  <a href={`tel:${o.phone}`} className="btn-primary btn-sm">
                    <Phone size={13} /> {o.phone}
                  </a>
                )}
                {o.email && (
                  <a href={`mailto:${o.email}`} className="btn-ghost btn-sm">
                    <Mail size={13} /> {o.email}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
