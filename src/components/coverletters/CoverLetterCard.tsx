import React, { useState } from 'react';
import { CoverLetter } from '../../types';

interface Props {
  coverLetter: CoverLetter;
  onEdit: (coverLetter: CoverLetter) => void;
  onDuplicate: (coverLetter: CoverLetter) => void;
  onDelete: (id: string) => void;
  onDownload: (coverLetter: CoverLetter) => void;
}

const CoverLetterCard: React.FC<Props> = ({ coverLetter, onEdit, onDuplicate, onDelete, onDownload }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const formatDate = (iso: string) => {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      <div className="cover-letter-card">
        <div className="cover-letter-card-preview">
          <div className="cover-letter-preview-document">
            <div className="cover-letter-preview-header">
              <div className="cover-letter-preview-line cover-letter-preview-line-title" />
              <div className="cover-letter-preview-line cover-letter-preview-line-subtitle" />
            </div>
            <div className="cover-letter-preview-body">
              <div className="cover-letter-preview-line" />
              <div className="cover-letter-preview-line" />
              <div className="cover-letter-preview-line cover-letter-preview-line-short" />
              <div className="cover-letter-preview-line" />
              <div className="cover-letter-preview-line cover-letter-preview-line-short" />
            </div>
          </div>
        </div>
        <div className="cover-letter-card-body">
          <div className="cover-letter-card-header">
            <div>
              <div className="cover-letter-card-title">{coverLetter.title}</div>
              <div className="cover-letter-card-company">{coverLetter.companyName}</div>
              <div className="cover-letter-card-job">{coverLetter.jobTitle}</div>
            </div>
            <div className="cover-letter-card-menu">
              <button className="btn btn-icon btn-ghost" onClick={() => setMenuOpen((o) => !o)} aria-label="More actions">
                •••
              </button>
              {menuOpen && (
                <div className="resume-card-menu-dropdown">
                  <button onClick={() => { onEdit(coverLetter); setMenuOpen(false); }}>Edit</button>
                  <button onClick={() => { onDuplicate(coverLetter); setMenuOpen(false); }}>Duplicate</button>
                  <button onClick={() => { onDownload(coverLetter); setMenuOpen(false); }}>Download</button>
                  <button className="resume-card-menu-danger" onClick={() => { setConfirmDelete(true); setMenuOpen(false); }}>Delete</button>
                </div>
              )}
            </div>
          </div>
          <div className="cover-letter-card-footer">
            <span>Updated {formatDate(coverLetter.updatedAt)}</span>
            <button className="btn btn-sm btn-primary" onClick={() => onEdit(coverLetter)}>Edit</button>
          </div>
        </div>
      </div>

      {confirmDelete && (
        <div className="auth-modal-overlay" onClick={() => setConfirmDelete(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="auth-title">Delete Cover Letter</h3>
            <p className="auth-subtitle">
              Are you sure you want to delete "{coverLetter.title}"? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setConfirmDelete(false)}>Cancel</button>
              <button className="btn btn-auth-primary" onClick={() => { onDelete(coverLetter.id); setConfirmDelete(false); }}>Delete Cover Letter</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CoverLetterCard;
