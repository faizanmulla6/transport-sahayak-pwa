import React from 'react';
import {
  AlertTriangle,
  ClipboardList,
  FileWarning,
  LifeBuoy,
  MapPin,
  MessageSquareHeart,
  SlidersHorizontal
} from 'lucide-react';
import { t } from '../data/i18n';
import { AppLanguage, ViewId } from '../types';

interface DashboardViewProps {
  lang: AppLanguage;
  onNavigate: (view: ViewId) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ lang, onNavigate }) => {
  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <h2 className="section-title" style={{ fontSize: 22 }}>
          {t(lang, 'welcomeTitle')}
        </h2>
        <p className="section-sub">{t(lang, 'welcomeSub')}</p>
      </div>

      <div className="card-grid">
        <button type="button" className="dash-card" onClick={() => onNavigate('complaint')}>
          <div className="dash-card-icon">
            <FileWarning size={22} />
          </div>
          <h3>{t(lang, 'fileComplaint')}</h3>
          <p>Report RO decantation delays, shortage issues, breakdowns or staff problems with auto-filled TL &amp; RO data.</p>
          <span className="dash-card-cta">Report Issue →</span>
        </button>

        <button type="button" className="dash-card blue" onClick={() => onNavigate('ro-details')}>
          <div className="dash-card-icon">
            <MapPin size={22} />
          </div>
          <h3>{t(lang, 'roDetails')}</h3>
          <p>Search Retail Outlets, call dealers or Sales Officers, check RTKM &amp; navigate via Google Maps.</p>
          <span className="dash-card-cta">Search ROs →</span>
        </button>

        <button type="button" className="dash-card" onClick={() => onNavigate('helpline')}>
          <div className="dash-card-icon">
            <LifeBuoy size={22} />
          </div>
          <h3>{t(lang, 'helpline')}</h3>
          <p>Driver &amp; Helper Change, EM Lock Opening &amp; IRIS Block Removal request slips with pre-filled emails.</p>
          <span className="dash-card-cta">Open Request Desk →</span>
        </button>

        <button type="button" className="dash-card blue" onClick={() => onNavigate('tracker')}>
          <div className="dash-card-icon">
            <ClipboardList size={22} />
          </div>
          <h3>{t(lang, 'tracker')}</h3>
          <p>Track submitted TL/RO Complaints by date, vehicle, or retail outlet.</p>
          <span className="dash-card-cta">View Register →</span>
        </button>

        <button type="button" className="dash-card red" onClick={() => onNavigate('trem-card')}>
          <div className="dash-card-icon">
            <AlertTriangle size={22} />
          </div>
          <h3>{t(lang, 'tremCard')}</h3>
          <p>HAZCHEM 3YE safety card, PPE checklist, fire fighting instructions &amp; 1-tap emergency / depot officer dialer.</p>
          <span className="dash-card-cta">View Safety Card →</span>
        </button>

        <button type="button" className="dash-card green" onClick={() => onNavigate('feedback')}>
          <div className="dash-card-icon">
            <MessageSquareHeart size={22} />
          </div>
          <h3>{t(lang, 'feedback')}</h3>
          <p>Rate depot services, share anonymous feedback on officers or suggest operational improvements.</p>
          <span className="dash-card-cta">Share Feedback →</span>
        </button>

        <button type="button" className="dash-card blue" onClick={() => onNavigate('admin')}>
          <div className="dash-card-icon">
            <SlidersHorizontal size={22} />
          </div>
          <h3>{t(lang, 'adminPanel')}</h3>
          <p>Officer-only Gate Clearance approvals &amp; Master Data management for ROs, Officers, TLs &amp; Transporters.</p>
          <span className="dash-card-cta">Officer Login →</span>
        </button>
      </div>
    </div>
  );
};
