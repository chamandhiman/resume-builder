import React, { useState } from 'react';
import { Mail, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  onBack: () => void;
  onClose: () => void;
}

const ForgotPasswordForm: React.FC<Props> = ({ onBack, onClose }) => {
  const { sendPasswordResetEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Please enter your email.');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(email);
      setSuccess('Password reset email sent. Check your inbox.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2 className="auth-title">Reset Password</h2>
      <p className="auth-subtitle">Enter your email and we'll send you a reset link</p>

      {error && (
        <div className="auth-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="auth-success">
          {success}
        </div>
      )}

      <div className="auth-field">
        <label htmlFor="forgot-email">Email</label>
        <div className="auth-input-wrap">
          <Mail size={16} className="auth-input-icon" />
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>
      </div>

      <button type="submit" className="btn btn-auth-primary" disabled={loading}>
        {loading ? 'Sending...' : (
          <>
            Send Reset Link
            <span className="btn-arrow">→</span>
          </>
        )}
      </button>

      <button type="button" className="auth-back" onClick={onBack}>
        <ArrowLeft size={16} />
        Back to Sign In
      </button>
    </form>
  );
};

export default ForgotPasswordForm;
