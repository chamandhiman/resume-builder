import React from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ClearDownloadsDialog: React.FC<Props> = ({ open, onClose, onConfirm }) => {
  if (!open) return null;
  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="auth-title">Clear all download history?</h3>
        <p className="auth-subtitle">This will remove download records only. Your resumes will not be deleted.</p>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-auth-primary" onClick={onConfirm}>Clear History</button>
        </div>
      </div>
    </div>
  );
};

export default ClearDownloadsDialog;
