import React, { useEffect } from 'react';
import {
  LayoutDashboard, FileText, Layout, Grid3x3,
  Mail, Briefcase, Download, CreditCard, Settings, Plus, X, Upload
} from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
  onImportResume: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
  { icon: FileText, label: 'My Resumes', id: 'my-resumes' },
  { icon: Layout, label: 'Templates', id: 'templates' },
  { icon: Grid3x3, label: 'Categories', id: 'categories' },
  { icon: Mail, label: 'Cover Letters', id: 'cover-letters' },
  { icon: Briefcase, label: 'Job Tracker', id: 'job-tracker' },
  { icon: Download, label: 'My Downloads', id: 'my-downloads' },
  { icon: CreditCard, label: 'Billing & Plans', id: 'billing' },
  { icon: Settings, label: 'Settings', id: 'settings' },
];

const Drawer: React.FC<Props> = ({ open, onClose, onImportResume }) => {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) {
      window.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-logo">
            <span className="drawer-logo-heart">♥</span>
            <div className="drawer-logo-text">
              <span className="drawer-brand-name">Loveable</span>
              <span className="drawer-brand-subtitle">RESUME BUILDER</span>
            </div>
          </div>
          <button className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <button className="drawer-new-btn">
            <Plus size={18} />
            Create New Resume
          </button>

          <button className="drawer-import-btn" onClick={onImportResume}>
            <Upload size={18} />
            Import Existing Resume
          </button>

          <nav className="drawer-nav">
            {menuItems.map((item) => (
              <button key={item.id} className="drawer-nav-btn">
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="drawer-premium-banner">
          <h4>
            <span style={{ fontSize: '16px' }}>♛</span>
            Unlock Premium
          </h4>
          <ul>
            <li>50+ Premium Templates</li>
            <li>Unlimited Downloads</li>
            <li>Multiple Export Options</li>
            <li>Priority Support</li>
          </ul>
          <button className="btn btn-premium-drawer">Upgrade Now</button>
        </div>
      </aside>
    </div>
  );
};

export default Drawer;
