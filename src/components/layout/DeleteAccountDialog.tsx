import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  open: boolean;
  onClose: () => void;
}

const DeleteAccountDialog: React.FC<Props> = ({ open, onClose }) => {
  const { deleteAccount } = useAuth();
  const [confirmText, setConfirmText] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [message, setMessage] = useState('');

  if (!open) return null;

  const handleDelete = async () => {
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
  };

  return (
    <div className="mobile-bottom-sheet-overlay open" onClick={status === 'success' ? onClose : undefined}>
      <div className={`mobile-bottom-sheet open`} role="dialog" aria-label="Delete account" onClick={(e) => e.stopPropagation()}>
        <div className="mobile-bottom-sheet-handle" />
        <div className="mobile-bottom-sheet-header">
          <span className="mobile-bottom-sheet-title">Delete account</span>
          <button type="button" onClick={onClose} className="mobile-bottom-sheet-close" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        <div className="mobile-bottom-sheet-body">
          {status === 'success' ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-primary)' }}>
              <div style={{ marginBottom: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 48, height: 48, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.15)', color: 'var(--error)' }}>
                <AlertTriangle size={24} />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Account deleted</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>{message}</p>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', minHeight: 44 }} onClick={onClose}>
                Close
              </button>
            </div>
          ) : (
            <>
              <div style={{ padding: '16px 4px 8px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.12)', color: 'var(--error)', flexShrink: 0 }}>
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>Delete account?</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    This will permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                </div>
              </div>

              <div style={{ padding: '8px 4px' }}>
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

              {status === 'error' && (
                <div style={{ padding: '8px 4px', color: 'var(--error)', fontSize: 13 }}>
                  {message}
                </div>
              )}

              <div style={{ padding: '12px 4px 16px', display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ flex: 1, justifyContent: 'center', minHeight: 44 }}
                  onClick={onClose}
                  disabled={status === 'loading'}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center', minHeight: 44, background: 'var(--error)', borderColor: 'var(--error)', color: '#fff' }}
                  onClick={handleDelete}
                  disabled={confirmText !== 'DELETE' || status === 'loading'}
                >
                  {status === 'loading' ? 'Deleting...' : 'Delete account'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountDialog;
