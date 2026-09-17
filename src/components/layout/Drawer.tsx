import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  Layout,
  Grid3x3,
  Mail,
  Briefcase,
  Download,
  CreditCard,
  Settings,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import UserProfileMenu from '../layout/UserProfileMenu';
import { useAuth } from '../../hooks/useAuth';
import DeleteAccountDialog from '../layout/DeleteAccountDialog';

interface Props {
  open: boolean;
  onClose: () => void;
  onImportResume?: () => void;
  activeItem?: string;
  onNavigate?: (page: 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'job-tracker' | 'settings' | 'editor') => void;
  onOpenAuth?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onDeleteAccount?: () => void;
  resumeCount?: number;
  templateCount?: number;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
  { icon: Layout, label: 'Templates', id: 'templates' },
  { icon: FileText, label: 'My Resumes', id: 'my-resumes' },
  { icon: Grid3x3, label: 'Categories', id: 'categories' },
  { icon: Mail, label: 'Cover Letters', id: 'cover-letters' },
  { icon: Briefcase, label: 'Job Tracker', id: 'job-tracker' },
  { icon: Download, label: 'My Downloads', id: 'my-downloads' },
];

const bottomMenuItems = [
  { icon: CreditCard, label: 'Billing & Plans', id: 'billing' },
  { icon: Settings, label: 'Settings', id: 'settings' },
];

const Drawer: React.FC<Props> = ({ open, onClose, onImportResume, activeItem, onNavigate, onOpenAuth, collapsed = false, onToggleCollapse, onDeleteAccount, resumeCount, templateCount }) => {
  const { user, isAuthenticated, signOut } = useAuth();
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) {
      document.addEventListener('keydown', onKey);
    }
    return () => {
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const handleNav = (id: string) => {
    if (id === 'dashboard' && onNavigate) onNavigate('dashboard');
    if (id === 'my-resumes' && onNavigate) onNavigate('resumes');
    if (id === 'my-downloads' && onNavigate) onNavigate('downloads');
    if (id === 'templates' && onNavigate) onNavigate('templates');
    if (id === 'categories' && onNavigate) onNavigate('categories');
    if (id === 'cover-letters' && onNavigate) onNavigate('cover-letters');
    if (id === 'job-tracker' && onNavigate) onNavigate('job-tracker');
    if (id === 'settings' && onNavigate) onNavigate('settings');
    if (id === 'editor' && onNavigate) onNavigate('editor');
    if (typeof window !== 'undefined' && window.innerWidth <= 768) onClose();
  };

  const handleProfileNav = (page: string) => {
    if (page === 'billing' && onNavigate) onNavigate('dashboard');
    if (page === 'profile' && onNavigate) onNavigate('dashboard');
    if (page === 'profile-settings' && onNavigate) onNavigate('dashboard');
  };

  return (
    <>
      <div
        className={`drawer-backdrop ${open ? 'drawer-backdrop-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`drawer ${open ? 'drawer-open' : 'drawer-closed'} ${collapsed ? 'drawer-collapsed' : 'drawer-expanded'}`}>
      <div className="drawer-header">
        <div className="drawer-brand-mini">
          <span className="drawer-brand-dot" />
          {!collapsed && <span className="drawer-brand-name">Loveable</span>}
        </div>
        <button className="btn btn-icon btn-ghost" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      <div className="drawer-body">
        <nav className="drawer-nav">
          {menuItems.map((item) => {
            const badge = item.id === 'my-resumes' && typeof resumeCount === 'number'
              ? resumeCount
              : item.id === 'templates' && typeof templateCount === 'number'
                ? templateCount
                : null;
            return (
              <button
                key={item.id}
                className={`drawer-nav-btn ${activeItem === item.id ? 'drawer-nav-btn-active' : ''}`}
                onClick={() => handleNav(item.id)}
                title={item.label}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
                {badge !== null && <span className="drawer-nav-badge">{badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="drawer-divider" />

        <nav className="drawer-nav">
          {bottomMenuItems.map((item) => (
            <button
              key={item.id}
              className={`drawer-nav-btn ${activeItem === item.id ? 'drawer-nav-btn-active' : ''}`}
              onClick={() => handleNav(item.id)}
              title={item.label}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </aside>
    <DeleteAccountDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} />
    </>
  );
};

export default Drawer;
