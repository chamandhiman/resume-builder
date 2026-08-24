import React, { useState } from 'react';
import { Mail, Lock, User, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  onToggleMode: () => void;
  onClose: () => void;
}

const SignUpForm: React.FC<Props> = ({ onToggleMode, onClose }) => {
  const { signUp, signInWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password, name);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to sign in with Google.';
      if (message.includes('popup-closed-by-user') || message.includes('cancelled-popup-request')) {
        setError('Google sign-in was cancelled.');
      } else if (message.includes('popup-blocked')) {
        setError('Popup was blocked. Please allow popups for this site.');
      } else if (message.includes('unauthorized-domain')) {
        setError('This domain is not authorized for Google sign-in.');
      } else if (message.includes('account-exists-with-different-credential')) {
        setError('An account already exists with this email using a different sign-in method.');
      } else if (message.includes('network-request-failed')) {
        setError('Network error. Please check your connection.');
      } else if (message.includes('Firebase is not configured')) {
        setError('Authentication is not configured. Please contact support.');
      } else {
        setError(message);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2 className="auth-title">Create Account</h2>
      <p className="auth-subtitle">Start building your professional resume</p>

      {error && (
        <div className="auth-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="auth-field">
        <label htmlFor="signup-name">Full Name</label>
        <div className="auth-input-wrap">
          <User size={16} className="auth-input-icon" />
          <input
            id="signup-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            autoComplete="name"
          />
        </div>
      </div>

      <div className="auth-field">
        <label htmlFor="signup-email">Email</label>
        <div className="auth-input-wrap">
          <Mail size={16} className="auth-input-icon" />
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>
      </div>

      <div className="auth-field">
        <label htmlFor="signup-password">Password</label>
        <div className="auth-input-wrap">
          <Lock size={16} className="auth-input-icon" />
          <input
            id="signup-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min 6 characters"
            autoComplete="new-password"
          />
          <button
            type="button"
            className="auth-password-toggle"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      <div className="auth-field">
        <label htmlFor="signup-confirm">Confirm Password</label>
        <div className="auth-input-wrap">
          <Lock size={16} className="auth-input-icon" />
          <input
            id="signup-confirm"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat password"
            autoComplete="new-password"
          />
        </div>
      </div>

      <button type="submit" className="btn btn-auth-primary" disabled={loading || googleLoading}>
        {loading ? 'Creating account...' : (
          <>
            Create Account
            <span className="btn-arrow">→</span>
          </>
        )}
      </button>

      <div className="auth-divider">
        <span>or</span>
      </div>

      <button type="button" className="btn btn-auth-google" disabled={loading || googleLoading} onClick={handleGoogle}>
        {googleLoading ? (
          'Signing in...'
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
          </>
        )}
      </button>

      <p className="auth-switch">
        Already have an account?{' '}
        <button type="button" onClick={onToggleMode}>
          Sign In
        </button>
      </p>
    </form>
  );
};

export default SignUpForm;
