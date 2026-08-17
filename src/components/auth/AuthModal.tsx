import React, { useState } from 'react';
import { X } from 'lucide-react';
import SignInForm from './SignInForm';
import SignUpForm from './SignUpForm';
import ForgotPasswordForm from './ForgotPasswordForm';

type AuthView = 'signin' | 'signup' | 'forgot';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [view, setView] = useState<AuthView>('signin');

  if (!isOpen) return null;

  const handleClose = () => {
    setView('signin');
    onClose();
  };

  return (
    <div className="auth-modal-overlay" onClick={handleClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <button className="auth-modal-close" onClick={handleClose} aria-label="Close">
          <X size={20} />
        </button>

        {view === 'signin' && (
          <SignInForm
            onToggleMode={() => setView('signup')}
            onForgotPassword={() => setView('forgot')}
            onClose={handleClose}
          />
        )}
        {view === 'signup' && (
          <SignUpForm
            onToggleMode={() => setView('signin')}
            onClose={handleClose}
          />
        )}
        {view === 'forgot' && (
          <ForgotPasswordForm
            onBack={() => setView('signin')}
            onClose={handleClose}
          />
        )}
      </div>
    </div>
  );
};

export default AuthModal;
