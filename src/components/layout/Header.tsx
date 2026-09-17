import React, { useEffect, useRef, useState } from 'react';
import { Menu, MoreHorizontal, User, Settings, CreditCard, LogOut, ChevronUp } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  resumeTitle?: string;
  pageTitle?: string;
  onToggleMenu?: () => void;
  saveStatus?: 'saved' | 'saving';
  onToggleOverflow?: () => void;
  onOpenAuth?: () => void;
  onNavigate?: (page: 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'job-tracker' | 'settings' | 'editor') => void;
}

const Header: React.FC<Props> = ({
  resumeTitle,
  pageTitle,
  onToggleMenu,
  saveStatus = 'saved',
  onToggleOverflow,
  onOpenAuth,
  onNavigate,
}) => {
  const { user, isAuthenticated, signOut } = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!accountOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setAccountOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [accountOpen]);

  const initials = (user?.displayName || user?.email || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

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
        {isAuthenticated && user ? (
          <div className="header-user" ref={accountRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className="user-profile-trigger"
              onClick={() => setAccountOpen((o) => !o)}
              aria-expanded={accountOpen}
              style={{ width: 'auto', height: 'auto', padding: '3px 8px 3px 3px' }}
            >
              <div className="header-avatar">{initials}</div>
              <span className="header-user-name">{user.displayName || user.email?.split('@')[0] || 'Account'}</span>
              <ChevronUp size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            </button>
            {accountOpen && (
              <div className="user-profile-popover" role="menu" style={{ right: 0, left: 'auto', bottom: 'auto', top: 'calc(100% + 8px)' }}>
                <div className="user-profile-popover-header">
                  <div className="user-profile-avatar user-profile-avatar-lg">{initials}</div>
                  <div className="user-profile-popover-info">
                    <div className="user-profile-popover-name">{user.displayName || user.email?.split('@')[0] || 'User'}</div>
                    <div className="user-profile-popover-email">{user.email}</div>
                     <span className="user-profile-badge">{user?.isPremium ? 'Premium Plan' : 'Free Plan'}</span>
                  </div>
                </div>
                <div className="user-profile-popover-divider" />
                <button type="button" className="user-profile-menu-item" role="menuitem" onClick={() => setAccountOpen(false)}>
                  <User size={14} />
                  <span>Profile</span>
                </button>
                <button type="button" className="user-profile-menu-item" role="menuitem" onClick={() => { setAccountOpen(false); onNavigate?.('settings'); }}>
                  <Settings size={14} />
                  <span>Settings</span>
                </button>
                <button type="button" className="user-profile-menu-item" role="menuitem" onClick={() => setAccountOpen(false)}>
                  <CreditCard size={14} />
                  <span>Billing & Plans</span>
                </button>
                <div className="user-profile-popover-divider" />
                <button type="button" className="user-profile-menu-item user-profile-menu-item-danger" role="menuitem" onClick={async () => { setAccountOpen(false); await signOut(); }}>
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <button className="btn btn-primary header-signin-btn" onClick={onOpenAuth} style={{ height: 36, padding: '0 14px', fontSize: 12 }}>
            Sign In
          </button>
        )}

        {onToggleOverflow && (
          <button className="header-mobile-overflow-btn btn btn-icon btn-ghost" aria-label="more options" onClick={onToggleOverflow}>
            <MoreHorizontal size={16} />
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
