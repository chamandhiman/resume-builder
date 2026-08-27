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
  LogIn,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import UserProfileMenu from '../layout/UserProfileMenu';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  open: boolean;
  onClose: () => void;
  onImportResume?: () => void;
  activeItem?: string;
  onNavigate?: (page: 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'job-tracker' | 'editor') => void;
  onOpenAuth?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
  { icon: FileText, label: 'My Resumes', id: 'my-resumes' },
  { icon: Layout, label: 'Templates', id: 'templates' },
  { icon: Grid3x3, label: 'Categories', id: 'categories' },
  { icon: Mail, label: 'Cover Letters', id: 'cover-letters' },
  { icon: Briefcase, label: 'Job Tracker', id: 'job-tracker' },
  { icon: Download, label: 'My Downloads', id: 'my-downloads' },
];

const bottomMenuItems = [
  { icon: CreditCard, label: 'Billing & Plans', id: 'billing' },
  { icon: Settings, label: 'Settings', id: 'settings' },
];

const Drawer: React.FC<Props> = ({ open, onClose, onImportResume, activeItem, onNavigate, onOpenAuth, collapsed = false, onToggleCollapse }) => {
  const { user, isAuthenticated, signOut } = useAuth();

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
    if (id === 'editor' && onNavigate) onNavigate('editor');
  };

  const handleProfileNav = (page: string) => {
    if (page === 'billing' && onNavigate) onNavigate('dashboard');
    if (page === 'profile' && onNavigate) onNavigate('dashboard');
    if (page === 'profile-settings' && onNavigate) onNavigate('dashboard');
  };

  return (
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
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`drawer-nav-btn ${activeItem === item.id ? 'drawer-nav-btn-active' : ''}`}
              onClick={() => handleNav(item.id)}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={18} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="drawer-divider" />

        <nav className="drawer-nav">
          {bottomMenuItems.map((item) => (
            <button
              key={item.id}
              className={`drawer-nav-btn ${activeItem === item.id ? 'drawer-nav-btn-active' : ''}`}
              onClick={() => handleNav(item.id)}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={18} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
      </div>

      {isAuthenticated && user ? (
        <div className="drawer-footer">
          <UserProfileMenu
            user={{
              displayName: user.displayName,
              email: user.email,
              photoURL: user.photoURL,
            }}
            onNavigate={handleProfileNav}
            onSignOut={signOut}
          />
        </div>
      ) : (
        <div className="drawer-footer">
          <button className="drawer-signin-btn" onClick={onOpenAuth}>
            <LogIn size={16} />
            {!collapsed && <span>Sign In</span>}
          </button>
        </div>
      )}
    </aside>
  );
};

export default Drawer;
