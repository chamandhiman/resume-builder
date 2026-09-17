import React, { useEffect, useRef, useState } from 'react';
import {
  User,
  FileText,
  CreditCard,
  Settings,
  LogOut,
  ChevronUp,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  user: {
    displayName?: string | null;
    email?: string | null;
    photoURL?: string | null;
  };
  onNavigate?: (page: string) => void;
  onSignOut: () => Promise<void>;
  onDeleteAccount?: () => void;
}

const UserProfileMenu: React.FC<Props> = ({ user, onNavigate, onSignOut, onDeleteAccount }) => {
  const [open, setOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    function onPointerDown(e: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  const initials = (user.displayName || user.email || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleNav = (page: string) => {
    setOpen(false);
    onNavigate?.(page);
  };

  const handleSignOut = async () => {
    setOpen(false);
    await onSignOut();
  };

  const handleDelete = () => {
    setOpen(false);
    setDeleteOpen(true);
  };

  return (
    <div className="user-profile-root" ref={menuRef}>
      <button
        type="button"
        className="user-profile-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <div className="user-profile-avatar">
          {user.photoURL ? (
            <img src={user.photoURL} alt="" />
          ) : (
            <span>{initials}</span>
          )}
        </div>
        <div className="user-profile-meta">
          <span className="user-profile-name">
            {user.displayName || user.email?.split('@')[0] || 'User'}
          </span>
          <span className="user-profile-email">{user.email}</span>
        </div>
        <ChevronUp size={14} className="user-profile-chevron" />
      </button>

      {open && (
        <div className="user-profile-popover" role="menu">
          <div className="user-profile-popover-header">
            <div className="user-profile-avatar user-profile-avatar-lg">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="user-profile-popover-info">
              <div className="user-profile-popover-name">
                {user.displayName || user.email?.split('@')[0] || 'User'}
              </div>
              <div className="user-profile-popover-email">{user.email}</div>
              <span className="user-profile-badge">Free Plan</span>
            </div>
          </div>
          <div className="user-profile-popover-divider" />
          <button type="button" className="user-profile-menu-item" role="menuitem" onClick={() => handleNav('profile')}>
            <User size={14} />
            <span>Profile</span>
          </button>
          <button type="button" className="user-profile-menu-item" role="menuitem" onClick={() => handleNav('settings')}>
            <Settings size={14} />
            <span>Profile Settings</span>
          </button>
          <button type="button" className="user-profile-menu-item" role="menuitem" onClick={() => handleNav('billing')}>
            <CreditCard size={14} />
            <span>Billing & Plans</span>
          </button>
          <div className="user-profile-popover-divider" />
          <button type="button" className="user-profile-menu-item" role="menuitem" onClick={handleSignOut}>
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
          {onDeleteAccount && (
            <button type="button" className="user-profile-menu-item user-profile-menu-item-danger" role="menuitem" onClick={handleDelete}>
              <Trash2 size={14} />
              <span>Delete account</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default UserProfileMenu;

