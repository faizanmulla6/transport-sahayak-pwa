import React from 'react';
import {
  AlertTriangle,
  ClipboardList,
  Download,
  FileWarning,
  Home,
  LifeBuoy,
  MapPin,
  MessageSquareHeart,
  SlidersHorizontal
} from 'lucide-react';
import { LANGUAGES, t } from '../data/i18n';
import { AppLanguage, ViewId } from '../types';

interface HeaderProps {
  depotName: string;
  lang: AppLanguage;
  onLangChange: (lang: AppLanguage) => void;
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  cloudEnabled: boolean;
  cloudLive: boolean;
  officerUnlocked: boolean;
  showInstallBtn: boolean;
  onInstallClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  depotName,
  lang,
  onLangChange,
  activeView,
  onNavigate,
  cloudEnabled,
  cloudLive,
  officerUnlocked,
  showInstallBtn,
  onInstallClick
}) => {
  const navItems: { id: ViewId; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: t(lang, 'dashboard'), icon: <Home size={15} /> },
    { id: 'complaint', label: t(lang, 'fileComplaint'), icon: <FileWarning size={15} /> },
    { id: 'ro-details', label: t(lang, 'roDetails'), icon: <MapPin size={15} /> },
    { id: 'helpline', label: t(lang, 'helpline'), icon: <LifeBuoy size={15} /> },
    { id: 'tracker', label: t(lang, 'tracker'), icon: <ClipboardList size={15} /> },
    { id: 'trem-card', label: t(lang, 'tremCard'), icon: <AlertTriangle size={15} /> },
    { id: 'feedback', label: t(lang, 'feedback'), icon: <MessageSquareHeart size={15} /> },
    { id: 'admin', label: t(lang, 'adminPanel'), icon: <SlidersHorizontal size={15} /> }
  ];

  const mobileItems: { id: ViewId; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: t(lang, 'dashboard'), icon: <Home size={19} /> },
    { id: 'complaint', label: 'Complaint', icon: <FileWarning size={19} /> },
    { id: 'ro-details', label: 'RO Map', icon: <MapPin size={19} /> },
    { id: 'helpline', label: 'Helpline', icon: <LifeBuoy size={19} /> },
    { id: 'admin', label: 'Admin', icon: <SlidersHorizontal size={19} /> }
  ];

  return (
    <>
      <header className="topbar">
        <div className="brand" onClick={() => onNavigate('dashboard')} role="button" tabIndex={0}>
          <img
            className="brand-logo"
            src="/bpcl-logo.jpg"
            alt="Bharat Petroleum Golden Jubilee Logo"
          />
          <div>
            <span className="brand-eyebrow">BPCL · {depotName}</span>
            <h1 className="brand-title">{t(lang, 'appName')}</h1>
          </div>
        </div>

        <div className="header-controls">
          <div className="lang-group" role="group" aria-label="Language">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                className={`lang-btn ${lang === l.code ? 'active' : ''}`}
                onClick={() => onLangChange(l.code)}
              >
                {l.native}
              </button>
            ))}
          </div>

          <span className={`pill ${cloudEnabled && cloudLive ? 'live' : 'local'}`}>
            {cloudEnabled ? (cloudLive ? '● Supabase Live' : '● Offline / Local') : '● Local PWA'}
          </span>

          {officerUnlocked && <span className="pill admin-on">Officer Mode</span>}

          {showInstallBtn && (
            <button type="button" className="btn-secondary btn-sm" onClick={onInstallClick}>
              <Download size={14} /> {t(lang, 'installApp')}
            </button>
          )}
        </div>
      </header>

      <nav className="tabbar" aria-label="Primary navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`tab ${activeView === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        {mobileItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mb-btn ${activeView === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};
