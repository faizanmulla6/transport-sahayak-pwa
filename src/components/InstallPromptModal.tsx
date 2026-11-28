import React from 'react';
import { Download, X } from 'lucide-react';

interface InstallPromptModalProps {
  isOpen: boolean;
  onInstall: () => void;
  onDismiss: () => void;
}

export const InstallPromptModal: React.FC<InstallPromptModalProps> = ({
  isOpen,
  onInstall,
  onDismiss
}) => {
  if (!isOpen) return null;

  return (
    <div className="install-banner-wrap" role="dialog" aria-label="Install Transport Sahayak App">
      <div className="install-banner">
        <button
          type="button"
          className="install-close"
          aria-label="Close install popup"
          onClick={onDismiss}
        >
          <X size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/pwa-192x192.png"
            alt="Transport Sahayak App Icon"
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              border: '1px solid var(--line)',
              background: '#fff',
              objectFit: 'contain',
              flexShrink: 0
            }}
          />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15.5, color: 'var(--brand-blue-deep)' }}>
              Install Transport Sahayak App
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-soft)', marginTop: 2 }}>
              Install as a standalone mobile app with offline RO lookup and home-screen icon.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button type="button" className="btn-primary btn-sm" style={{ flex: 1 }} onClick={onInstall}>
            <Download size={15} /> Install App Now
          </button>
          <button type="button" className="btn-ghost btn-sm" onClick={onDismiss}>
            Not Now
          </button>
        </div>
      </div>
    </div>
  );
};
