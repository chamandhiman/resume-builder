import React from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
}

const DeleteDownloadDialog: React.FC<Props> = ({ open, onClose, onConfirm, title }) => {
  if (!open) return null;
  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="auth-title">Remove this download from history?</h3>
        {title && <p className="auth-subtitle">{title}</p>}
        <p className="auth-subtitle">This will remove the download record only. Your resume will not be deleted.</p>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-auth-primary" onClick={onConfirm}>Remove</button>
        </div>
      </div>
    </div>
  );
};

export default DeleteDownloadDialog;
