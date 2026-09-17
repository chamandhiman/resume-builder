import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Edit, Copy, Download, Trash2, MoreVertical, Check } from 'lucide-react';
import { ResumeData } from '../../types';
import { downloadHistoryService } from '../../services/downloadHistoryService';
import { activityService } from '../../services/activityService';
import { templateRegistry, getTemplateById } from '../../data/templates/templateRegistry';
import ResumeThumbnail from './ResumeThumbnail';

interface Props {
  resume: ResumeData;
  onEdit: (resume: { id: string; title: string; templateId: string; updatedAt: string }) => void;
  onDuplicate: (resume: { id: string; title: string; templateId: string; updatedAt: string }) => void;
  onDelete: (id: string) => void;
  onDownload: (resume: { id: string; title: string; templateId: string; updatedAt: string }) => void;
  onRename?: (id: string, title: string) => void;
}

const sanitizeTitle = (value: string): string => {
  const cleaned = (value || 'Untitled Resume').replace(/<[^>]*>/g, '').trim();
  return cleaned || 'Untitled Resume';
};

const ResumeCard: React.FC<Props> = ({ resume, onEdit, onDuplicate, onDelete, onDownload }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const safeDisplayTitle = sanitizeTitle(resume.personalInfo.fullName);
  const [titleValue, setTitleValue] = useState(safeDisplayTitle);
  const deleteBtnRef = useRef<HTMLButtonElement | null>(null);
  const deletePopoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!confirmDelete) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const popover = deletePopoverRef.current;
      const btn = deleteBtnRef.current;
      if (popover && !popover.contains(target) && btn && !btn.contains(target)) {
        setConfirmDelete(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setConfirmDelete(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmDelete]);

  const template = getTemplateById(resume.templateId);
  const isPremium = template?.isPremium || false;

  const commitTitle = useCallback(async () => {
    const trimmed = sanitizeTitle(titleValue);
    onEdit({ id: resume.id, title: trimmed, templateId: resume.templateId, updatedAt: new Date().toISOString() });
    setTitleValue(trimmed);
    setEditingTitle(false);
  }, [titleValue, resume, onEdit]);

  const handleDownload = useCallback(() => {
    downloadHistoryService.add({
      resumeId: resume.id,
      resumeTitle: safeDisplayTitle,
      templateId: resume.templateId,
      format: 'pdf',
      documentType: 'resume',
    });
    activityService.add({
      type: 'resume_downloaded',
      label: 'Resume downloaded',
      description: safeDisplayTitle,
    });
    onDownload({ id: resume.id, title: safeDisplayTitle, templateId: resume.templateId, updatedAt: resume.updatedAt });
    setMenuOpen(false);
  }, [resume, onDownload, safeDisplayTitle]);

  const handleDuplicate = useCallback(() => {
    activityService.add({
      type: 'resume_duplicated',
      label: 'Resume duplicated',
      description: safeDisplayTitle,
    });
    onDuplicate({ id: resume.id, title: safeDisplayTitle, templateId: resume.templateId, updatedAt: resume.updatedAt });
    setMenuOpen(false);
  }, [resume, onDuplicate, safeDisplayTitle]);

  const handleDelete = useCallback(() => {
    onDelete(resume.id);
    activityService.add({
      type: 'resume_deleted',
      label: 'Resume deleted',
      description: safeDisplayTitle,
    });
    setConfirmDelete(false);
    setMenuOpen(false);
  }, [resume, onDelete, safeDisplayTitle]);

  const deletePopoverStyle: React.CSSProperties = confirmDelete && deleteBtnRef.current
    ? (() => {
        const btnRect = deleteBtnRef.current.getBoundingClientRect();
        return {
          position: 'fixed',
          bottom: window.innerHeight - btnRect.top + 8,
          right: window.innerWidth - btnRect.right,
          zIndex: 1100,
        };
      })()
    : { display: 'none' };

  return (
    <>
      <div className="resume-card">
        <div className="resume-card-preview">
          <ResumeThumbnail resume={resume} />
        </div>
        <div className="resume-card-body">
          <div className="resume-card-header">
            {editingTitle ? (
              <input
                className="resume-card-title-input"
                value={titleValue}
                onChange={(e) => setTitleValue(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTitle();
                  if (e.key === 'Escape') {
                    setTitleValue(safeDisplayTitle);
                    setEditingTitle(false);
                  }
                }}
                autoFocus
              />
            ) : (
              <div className="resume-card-title" onClick={() => setEditingTitle(true)}>
                {safeDisplayTitle}
              </div>
            )}
            <div className="resume-card-menu">
              <button className="btn btn-icon btn-ghost" onClick={() => setMenuOpen((o) => !o)} aria-label="More actions">
                <MoreVertical size={14} />
              </button>
              {menuOpen && (
                <div className="resume-card-menu-dropdown">
                  <button onClick={handleDownload}><Download size={14} /> Download</button>
                  <button onClick={handleDuplicate}><Copy size={14} /> Duplicate</button>
                  <button className="resume-card-menu-danger" onClick={() => { setMenuOpen(false); setConfirmDelete(true); }}><Trash2 size={14} /> Delete</button>
                </div>
              )}
            </div>
            <button
              ref={deleteBtnRef}
              type="button"
              className="btn btn-icon btn-ghost resume-card-delete-btn"
              onClick={() => setConfirmDelete((prev) => !prev)}
              aria-label="Delete resume"
              title="Delete resume"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <div className="resume-card-meta">
            <span>{template?.name || resume.templateId}</span>
            {isPremium && <span className="resume-card-premium-badge">Premium</span>}
          </div>
          <div className="resume-card-footer">
            <span>Updated {formatRelativeTime(resume.updatedAt)}</span>
            <button className="btn btn-sm btn-primary" onClick={() => onEdit({ id: resume.id, title: safeDisplayTitle, templateId: resume.templateId, updatedAt: resume.updatedAt })}>
              <Edit size={14} />
              Edit
            </button>
          </div>
        </div>
      </div>

      {confirmDelete && (
        <div ref={deletePopoverRef} className="resume-card-delete-popover" style={deletePopoverStyle}>
          <div className="resume-card-delete-popover-title">Delete resume?</div>
          <div className="resume-card-delete-popover-text">
            Are you sure you want to delete &quot;{safeDisplayTitle}&quot;? This action cannot be undone.
          </div>
          <div className="resume-card-delete-popover-actions">
            <button className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(false)}>No</button>
            <button className="btn btn-auth-primary btn-sm" onClick={handleDelete}>Yes</button>
          </div>
        </div>
      )}
    </>
  );
};

function formatRelativeTime(iso: string) {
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
}

export default ResumeCard;
