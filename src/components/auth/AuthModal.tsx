import React from 'react';
import { X } from 'lucide-react';
import GoogleSignInForm from './GoogleSignInForm';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  loginPrompt?: { title: string; subtitle: string };
}

const AuthModal: React.FC<Props> = ({ isOpen, onClose, loginPrompt }) => {
  if (!isOpen) return null;

  const handleClose = () => {
    onClose();
  };

  return (
    <div className="auth-modal-overlay" onClick={handleClose}>
      <div className="auth-modal auth-modal-split" onClick={(e) => e.stopPropagation()}>
        <button className="auth-modal-close" onClick={handleClose} aria-label="Close">
          <X size={20} />
        </button>

        <div className="auth-modal-brand">
          <div className="auth-brand-content">
            <h2 className="auth-brand-title">Create your masterpiece</h2>
            <p className="auth-brand-highlight">IT'S FREE</p>
            <div className="auth-brand-illustration">
              <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="20" y="10" width="80" height="100" rx="8" stroke="#DFFF00" strokeWidth="2" fill="none" />
                <circle cx="45" cy="40" r="8" stroke="#DFFF00" strokeWidth="2" fill="none" />
                <path d="M35 55 H85" stroke="#DFFF00" strokeWidth="2" strokeLinecap="round" />
                <path d="M35 65 H70" stroke="#DFFF00" strokeWidth="2" strokeLinecap="round" />
                <path d="M35 75 H60" stroke="#DFFF00" strokeWidth="2" strokeLinecap="round" />
                <path d="M80 85 L95 100" stroke="#DFFF00" strokeWidth="2" strokeLinecap="round" />
                <path d="M90 80 L100 95" stroke="#DFFF00" strokeWidth="2" strokeLinecap="round" />
                <circle cx="95" cy="75" r="3" fill="#DFFF00" />
              </svg>
            </div>
          </div>
        </div>

        <div className="auth-modal-form">
          <GoogleSignInForm onClose={handleClose} />
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
