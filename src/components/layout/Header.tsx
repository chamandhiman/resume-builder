import React, { useEffect, useRef, useState } from 'react';
import { Menu, Bell, HelpCircle } from 'lucide-react';

interface Props {
  resumeTitle?: string;
  pageTitle?: string;
  onToggleMenu?: () => void;
  saveStatus?: 'saved' | 'saving';
}

const Header: React.FC<Props> = ({
  resumeTitle,
  pageTitle,
  onToggleMenu,
  saveStatus = 'saved',
}) => {
  return (
    <header className="header">
      <button className="header-hamburger" aria-label="menu" onClick={onToggleMenu}>
        <Menu size={22} />
      </button>

      <div className="header-brand">
        <span className="header-brand-icon">♥</span>
        <div className="header-brand-text">
          <span className="header-brand-name">Loveable</span>
          <span className="header-brand-subtitle">RESUME BUILDER</span>
        </div>
      </div>

      <div className="header-divider" />

      <div className="header-resume-name">
        <span className="resume-title-text">{resumeTitle || pageTitle || 'Dashboard'}</span>
      </div>

      <div className="header-spacer" />

      <div className="header-actions">
        <button className="btn btn-icon btn-ghost" aria-label="help">
          <HelpCircle size={16} />
        </button>

        <button className="btn btn-icon btn-ghost" aria-label="notifications">
          <Bell size={16} />
        </button>
      </div>
    </header>
  );
};

export default Header;
