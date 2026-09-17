import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import AppPageShell from '../components/layout/AppPageShell';
import { Shield, Trash2, User, Mail, Globe, Moon, Bell, Lock } from 'lucide-react';

interface Props {
  onNavigate: (page: 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'job-tracker' | 'settings' | 'editor') => void;
}

type SettingSection = 'account' | 'preferences' | 'danger';

const Settings: React.FC<Props> = ({ onNavigate }) => {
  const { user, isAuthenticated, signOut, deleteAccount } = useAuth();
  const [activeSection, setActiveSection] = useState<SettingSection>('account');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [message, setMessage] = useState('');
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    pushNotifications: false,
    darkMode: true,
    language: 'en',
  });

  const initials = useMemo(() => {
    if (!user) return 'U';
    const source = user.displayName || user.email || 'U';
    return source.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  }, [user]);

  const handleDelete = useCallback(async () => {
    if (confirmText !== 'DELETE') return;
    setStatus('loading');
    setMessage('');
    try {
      await deleteAccount();
      setStatus('success');
      setMessage('Your account has been deleted.');
    } catch (error: any) {
      setStatus('error');
      setMessage(error?.message || 'Account deletion could not be completed. Please try again.');
    }
  }, [confirmText, deleteAccount]);

  const handleSignOut = useCallback(async () => {
    await signOut();
    onNavigate('dashboard');
  }, [signOut, onNavigate]);

  const sections: { id: SettingSection; label: string; icon: React.ElementType; description: string }[] = [
    { id: 'account', label: 'Account', icon: User, description: 'Profile details and account info' },
    { id: 'preferences', label: 'Preferences', icon: Globe, description: 'Notifications, appearance, language' },
    { id: 'danger', label: 'Danger Zone', icon: Trash2, description: 'Irreversible account actions' },
  ];

  const renderAccountSection = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '16px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #B8E000)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18, color: '#0F0F0F', flexShrink: 0 }}>
          {initials}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.displayName || 'User'}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.email}
          </div>
          <div style={{ marginTop: 4 }}>
            <span className="user-profile-badge">{user?.isPremium ? 'Premium Plan' : 'Free Plan'}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ padding: '14px 16px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', flexShrink: 0 }}>
            <Mail size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Email</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
          </div>
        </div>

        <div style={{ padding: '14px 16px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', flexShrink: 0 }}>
            <Shield size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Security</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Password and authentication</div>
          </div>
        </div>

        <div style={{ padding: '14px 16px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', flexShrink: 0 }}>
            <Lock size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>Login Sessions</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Manage active sessions</div>
          </div>
        </div>
      </div>

      <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', minHeight: 44 }} onClick={handleSignOut}>
        Sign Out
      </button>
    </div>
  );

  const renderPreferencesSection = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {[
        { label: 'Email Notifications', description: 'Receive product updates and reminders', icon: Bell, value: preferences.emailNotifications, onChange: (v: boolean) => setPreferences((p) => ({ ...p, emailNotifications: v })) },
        { label: 'Push Notifications', description: 'Browser push notifications', icon: Bell, value: preferences.pushNotifications, onChange: (v: boolean) => setPreferences((p) => ({ ...p, pushNotifications: v })) },
        { label: 'Dark Mode', description: 'Use dark theme across the app', icon: Moon, value: preferences.darkMode, onChange: (v: boolean) => setPreferences((p) => ({ ...p, darkMode: v })) },
      ].map((item) => (
        <div key={item.label} style={{ padding: '14px 16px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', flexShrink: 0 }}>
            <item.icon size={18} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{item.label}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.description}</div>
          </div>
          <label style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
            <input type="checkbox" checked={item.value} onChange={(e) => item.onChange(e.target.checked)} style={{ width: 40, height: 22, appearance: 'none', background: item.value ? 'var(--accent)' : 'var(--bg-tertiary)', borderRadius: 999, border: '1px solid var(--border)', cursor: 'pointer', position: 'relative', outline: 'none' }} />
          </label>
        </div>
      ))}
    </div>
  );

  const renderDangerSection = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ padding: '16px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 'var(--radius-lg)', color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.5 }}>
        Deleting your account is permanent and will remove all your data, including resumes, cover letters, and job applications. This action cannot be undone.
      </div>

      <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center', minHeight: 44, borderColor: 'var(--error)', color: 'var(--error)' }} onClick={() => setDeleteOpen(true)}>
        <Trash2 size={16} />
        Delete Account
      </button>

      {deleteOpen && (
        <div style={{ padding: '16px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>Delete account?</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            This will permanently delete your account and all associated data. This action cannot be undone.
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, display: 'block' }}>
              Type DELETE to confirm
            </label>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                background: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
                fontSize: 14,
                fontFamily: 'var(--font-sans)',
                outline: 'none',
              }}
            />
          </div>
          {status === 'error' && <div style={{ color: 'var(--error)', fontSize: 13 }}>{message}</div>}
          {status === 'success' && <div style={{ color: 'var(--success)', fontSize: 13 }}>{message}</div>}
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-outline" style={{ flex: 1, justifyContent: 'center', minHeight: 44 }} onClick={() => { setDeleteOpen(false); setConfirmText(''); setStatus('idle'); setMessage(''); }}>
              Cancel
            </button>
            <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', minHeight: 44, background: 'var(--error)', borderColor: 'var(--error)', color: '#fff' }} onClick={handleDelete} disabled={confirmText !== 'DELETE' || status === 'loading'}>
              {status === 'loading' ? 'Deleting...' : 'Delete account'}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <AppPageShell>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>Settings</h1>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '6px 0 0' }}>Manage your account and preferences.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                padding: '16px',
                background: activeSection === section.id ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                border: `1px solid ${activeSection === section.id ? 'var(--border-hover)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-lg)',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all var(--transition-fast)',
              }}
            >
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', flexShrink: 0 }}>
                <section.icon size={18} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{section.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{section.description}</div>
              </div>
            </button>
          ))}
        </div>

        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '20px 20px 24px' }}>
          {activeSection === 'account' && renderAccountSection()}
          {activeSection === 'preferences' && renderPreferencesSection()}
          {activeSection === 'danger' && renderDangerSection()}
        </div>
      </div>
    </AppPageShell>
  );
};

export default Settings;
