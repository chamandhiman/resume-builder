import React, { useState } from 'react';
import { MoreVertical, ExternalLink, Edit, Copy, Trash2 } from 'lucide-react';
import { JobApplication } from '../../types';
import JobStatusBadge from './JobStatusBadge';

interface Props {
  job: JobApplication;
  onOpen: (job: JobApplication) => void;
  onEdit: (job: JobApplication) => void;
  onDuplicate: (job: JobApplication) => void;
  onDelete: (id: string) => void;
}

const JobCard: React.FC<Props> = ({ job, onOpen, onEdit, onDuplicate, onDelete }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const formatDate = (iso?: string) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString();
  };

  return (
    <div className="job-card">
      <div className="job-card-body">
        <div className="job-card-header">
          <div>
            <div className="job-card-company">{job.companyName}</div>
            <div className="job-card-title">{job.jobTitle}</div>
            <div className="job-card-meta">{job.location} {job.employmentType ? `• ${job.employmentType}` : ''}</div>
          </div>
          <JobStatusBadge status={job.status} />
        </div>
        <div className="job-card-dates">
          <div>Applied: {formatDate(job.appliedDate)}</div>
          <div>Follow-up: {formatDate(job.followUpDate)}</div>
        </div>
      </div>
      <div className="job-card-actions">
        <button className="btn btn-sm btn-outline" onClick={() => onOpen(job)}>Open</button>
        <div style={{ position: 'relative' }}>
          <button className="btn btn-icon btn-ghost" onClick={() => setMenuOpen((o) => !o)} aria-label="More actions">
            <MoreVertical size={16} />
          </button>
          {menuOpen && (
            <div className="resume-card-menu-dropdown">
              <button onClick={() => { onEdit(job); setMenuOpen(false); }}><Edit size={14} /> Edit</button>
              <button onClick={() => { onDuplicate(job); setMenuOpen(false); }}><Copy size={14} /> Duplicate</button>
              <button className="resume-card-menu-danger" onClick={() => { onDelete(job.id); setMenuOpen(false); }}><Trash2 size={14} /> Delete</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobCard;
