import React, { useState, useCallback, useEffect, useRef } from 'react';
import { FileText, Edit, Copy, Download, Trash2 } from 'lucide-react';
import { CloudResumeMeta } from '../../services/cloudResumeService';
import { getTemplateById } from '../../data/templates/templateRegistry';

interface ResumeMeta {
  id: string;
  title: string;
  templateId: string;
  updatedAt: string;
}

interface Props {
  resumes: ResumeMeta[];
  onEdit: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDownload: (id: string) => void;
  onDelete: (id: string) => void;
  onCreateNew: () => void;
  onImport: () => void;
  onViewAll?: () => void;
}

const formatRelativeTime = (iso?: string) => {
  if (!iso) return 'Unknown';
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

const RecentResumes: React.FC<Props> = ({ resumes, onEdit, onDuplicate, onDownload, onDelete, onCreateNew, onImport, onViewAll }) => {
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const deletePopoverRef = useRef<HTMLDivElement | null>(null);

  const sanitize = (value: string) => (value || '').replace(/<[^>]*>/g, '').trim() || 'Untitled Resume';

  useEffect(() => {
    if (!deleteTargetId) return;
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (deletePopoverRef.current && deletePopoverRef.current.contains(target)) return;
      setDeleteTargetId(null);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDeleteTargetId(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [deleteTargetId]);

  const handleDeleteClick = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setDeleteTargetId((current) => (current === id ? null : id));
  }, []);

  const handleDeleteConfirm = useCallback(
    (id: string) => {
      setDeleteTargetId(null);
      onDelete(id);
    },
    [onDelete]
  );

  if (!resumes.length) {
    return (
      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h3 className="dashboard-section-title">Recent Resumes</h3>
        </div>
        <div className="dashboard-empty">
          <div className="dashboard-empty-icon">
            <FileText size={32} />
          </div>
          <p className="dashboard-empty-title">No resumes yet</p>
          <p className="dashboard-empty-subtitle">Create your first professional resume and start building your career.</p>
          <div className="dashboard-empty-actions">
            <button className="btn btn-primary" onClick={onCreateNew}>Create New Resume</button>
            <button className="btn btn-outline" onClick={onImport}>Import Existing Resume</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-section">
      <div className="dashboard-section-header">
        <h3 className="dashboard-section-title">Recent Resumes</h3>
        <button className="dashboard-link-btn" onClick={onViewAll}>View All →</button>
      </div>
      <div className="dashboard-resume-list">
        {resumes.slice(0, 5).map((resume) => {
          const template = getTemplateById(resume.templateId);
          const isDeleteOpen = deleteTargetId === resume.id;
          return (
            <div key={resume.id} className="dashboard-resume-card">
              <div className="dashboard-resume-thumb">
                <FileText size={20} />
              </div>
              <div className="dashboard-resume-info">
                <div className="dashboard-resume-title">{sanitize(resume.title)}</div>
                <div className="dashboard-resume-meta">{template?.name || resume.templateId}</div>
                <div className="dashboard-resume-meta">Updated {formatRelativeTime(resume.updatedAt)}</div>
              </div>
              <div className="dashboard-resume-actions">
                <button
                  className="btn btn-icon btn-ghost"
                  title="Edit"
                  aria-label="Edit resume"
                  onClick={(e) => { e.stopPropagation(); onEdit(resume.id); }}
                >
                  <Edit size={14} />
                </button>
                <button
                  className="btn btn-icon btn-ghost"
                  title="Duplicate"
                  aria-label="Duplicate resume"
                  onClick={(e) => { e.stopPropagation(); onDuplicate(resume.id); }}
                >
                  <Copy size={14} />
                </button>
                <button
                  className="btn btn-icon btn-ghost"
                  title="Download"
                  aria-label="Download resume"
                  onClick={(e) => { e.stopPropagation(); onDownload(resume.id); }}
                >
                  <Download size={14} />
                </button>
                <button
                  className="btn btn-icon btn-ghost"
                  title={isDeleteOpen ? 'Cancel delete' : 'Delete resume'}
                  aria-label="Delete resume"
                  onClick={(e) => handleDeleteClick(e, resume.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
              {isDeleteOpen && (
                <div className="dashboard-resume-delete-popover" ref={deletePopoverRef}>
                  <p>Delete this resume? This action cannot be undone.</p>
                  <div className="popover-actions">
                    <button className="btn btn-outline" onClick={() => setDeleteTargetId(null)}>Cancel</button>
                    <button className="btn btn-auth-primary" onClick={() => handleDeleteConfirm(resume.id)}>Delete</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentResumes;
