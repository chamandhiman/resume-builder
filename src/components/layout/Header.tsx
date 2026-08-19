import React, { useEffect, useRef, useState } from 'react';
import { Menu, Bell, HelpCircle, Download, Crown, Heart, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  resumeTitle: string;
  onExportPDF: () => void;
  onExportDOCX: () => void;
  onExportTXT: () => void;
  onExportHTML: () => void;
  onToggleMenu?: () => void;
  onOpenAuth?: () => void;
  saveStatus?: 'saved' | 'saving';
  exportStatus?: { loading: boolean; error: string | null };
}

const Header: React.FC<Props> = ({ resumeTitle, onExportPDF, onExportDOCX, onExportTXT, onExportHTML, onToggleMenu, onOpenAuth, saveStatus = 'saved', exportStatus }) => {
  const { isAuthenticated, user, signOut } = useAuth();
  const isExporting = exportStatus?.loading;
  const [downloadOpen, setDownloadOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!downloadOpen) return;
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setDownloadOpen(false);
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [downloadOpen]);

  return (
    <header className="header">
      <button className="header-hamburger" aria-label="menu" onClick={onToggleMenu}>
        <Menu size={22} />
      </button>

      <div className="header-brand">
        <Heart size={22} className="header-brand-icon" fill="currentColor" />
        <div className="header-brand-text">
          <span className="header-brand-name">Loveable</span>
          <span className="header-brand-subtitle">RESUME BUILDER</span>
        </div>
      </div>

      <div className="header-divider" />

      <div className="header-resume-name">
        <span className="resume-title-text">{resumeTitle}</span>
        <div className="save-status">
          <span className="save-dot" />
          <span>{isExporting ? 'Generating...' : 'All changes saved'}</span>
        </div>
      </div>

      <div className="header-spacer" />

      <div className="header-actions">
        <div className="download-dropdown" ref={dropdownRef}>
          <button className="btn btn-download" disabled={isExporting} onClick={() => setDownloadOpen((o) => !o)}>
            <Download size={14} />
            Download
            <span className="download-chevron">▾</span>
          </button>
          {downloadOpen && (
            <div className="download-menu">
              <button className="download-menu-item" onClick={onExportPDF} disabled={isExporting}>
                <Download size={14} />
                PDF
                <span className="format-badge">A4</span>
              </button>
              <button className="download-menu-item" onClick={onExportDOCX} disabled={isExporting}>
                <Download size={14} />
                DOCX
                <span className="format-badge">.docx</span>
              </button>
              <button className="download-menu-item" onClick={onExportTXT} disabled={isExporting}>
                <Download size={14} />
                TXT
              </button>
              <button className="download-menu-item" onClick={onExportHTML} disabled={isExporting}>
                <Download size={14} />
                HTML
              </button>
            </div>
          )}
        </div>

        <button className="btn btn-upgrade">
          <Crown size={14} />
          Upgrade to Premium
        </button>

        <button className="btn btn-icon btn-ghost" aria-label="help">
          <HelpCircle size={16} />
        </button>

        <button className="btn btn-icon btn-ghost" aria-label="notifications">
          <Bell size={16} />
        </button>

        {isAuthenticated && user ? (
          <div className="header-user">
            <div className="header-avatar">
              {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
            </div>
            <span className="header-user-name">{user.displayName || user.email}</span>
            <button className="btn btn-icon btn-ghost" aria-label="sign out" onClick={handleSignOut}>
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <button className="btn btn-outline" onClick={onOpenAuth}>
            <LogIn size={14} />
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
