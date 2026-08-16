import React from 'react';
import { Menu, Bell, Star } from 'lucide-react';

interface Props {
  resumeTitle: string;
  onExportPDF: () => void;
  onExportDOCX: () => void;
  onExportTXT: () => void;
  onExportHTML: () => void;
}

const Header: React.FC<Props> = ({ resumeTitle, onExportPDF, onExportDOCX, onExportTXT, onExportHTML }) => {
  return (
    <header className="header">
      <button className="btn btn-icon btn-ghost" aria-label="menu">
        <Menu size={18} />
      </button>

      <a className="header-logo" href="#">
        <span className="header-logo-heart">❤</span>
        <div className="header-logo-text">
          <span className="brand-name">Loveable</span>
          <span className="brand-subtitle">Resume Builder</span>
        </div>
      </a>

      <div className="header-divider" />

      <div className="header-resume-name">
        <div>
          <div className="resume-title-text">{resumeTitle}</div>
          <div className="save-status"><span className="dot" /> All changes saved</div>
        </div>
      </div>

      <div className="header-actions">
        <button className="btn btn-outline" onClick={onExportPDF}>Download PDF</button>
        <button className="btn btn-outline" onClick={onExportDOCX}>Download DOCX</button>
        <div className="header-user">
          <button className="btn btn-ghost">Upgrade to Premium</button>
        </div>
        <button className="btn btn-icon btn-ghost" aria-label="notifications"><Bell size={16} /></button>
      </div>
    </header>
  );
};

export default Header;
