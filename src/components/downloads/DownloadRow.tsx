import React, { useState } from 'react';
import { Download, Trash2, MoreVertical, ExternalLink, FileText, Mail } from 'lucide-react';
import { DownloadRecord } from '../../services/downloadHistoryService';
import { templateRegistry, getTemplateById } from '../../data/templates/templateRegistry';

interface Props {
  record: DownloadRecord;
  onDownloadAgain: (record: DownloadRecord) => void;
  onOpenResume: (record: DownloadRecord) => void;
  onDelete: (id: string) => void;
  downloading: boolean;
}

const DownloadRow: React.FC<Props> = ({ record, onDownloadAgain, onOpenResume, onDelete, downloading }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const template = getTemplateById(record.templateId);
  const isMissing = !template && !record.resumeTitle;
  const isCoverLetter = record.documentType === 'cover-letter';

  const formatLabel = record.format.toUpperCase();
  const isPdf = record.format === 'pdf';
  const isDocx = record.format === 'docx';

  return (
    <div className={`download-row ${isMissing ? 'download-row-missing' : ''}`}>
      <div className="download-row-primary">
        <div className="download-row-thumb">
          {isCoverLetter ? <Mail size={20} /> : <FileText size={20} />}
        </div>
        <div className="download-row-info">
          <div className="download-row-title">{isMissing ? 'Document no longer available' : record.resumeTitle}</div>
          <div className="download-row-meta">
            <span>{isCoverLetter ? 'Cover Letter' : (template?.name || record.templateId)}</span>
            {!isCoverLetter && template?.isPremium && <span className="resume-card-premium-badge">Premium</span>}
          </div>
        </div>
      </div>

      <div className="download-row-format">
        <span className={`format-badge ${isPdf ? 'format-badge-pdf' : ''} ${isDocx ? 'format-badge-docx' : ''}`}>{formatLabel}</span>
      </div>

      <div className="download-row-date">{formatRelativeTime(record.timestamp)}</div>

      <div className="download-row-actions">
        {!isMissing && !isCoverLetter && (
          <>
            <button className="btn btn-sm btn-outline" onClick={() => onDownloadAgain(record)} disabled={downloading}>
              <Download size={14} />
              {downloading ? 'Generating...' : 'Download Again'}
            </button>
            <button className="btn btn-sm btn-ghost" onClick={() => onOpenResume(record)}>
              <ExternalLink size={14} />
              Open
            </button>
          </>
        )}
        {!isMissing && isCoverLetter && (
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Cover letter download</span>
        )}
        <div className="resume-card-menu">
          <button className="btn btn-icon btn-ghost" onClick={() => setMenuOpen((o) => !o)} aria-label="More actions">
            <MoreVertical size={14} />
          </button>
          {menuOpen && (
            <div className="resume-card-menu-dropdown">
              {!isMissing && !isCoverLetter && (
                <button onClick={() => { onDownloadAgain(record); setMenuOpen(false); }}><Download size={14} /> Download Again</button>
              )}
              {!isMissing && !isCoverLetter && (
                <button onClick={() => { onOpenResume(record); setMenuOpen(false); }}><ExternalLink size={14} /> Open Resume</button>
              )}
              <button className="resume-card-menu-danger" onClick={() => { onDelete(record.id); setMenuOpen(false); }}><Trash2 size={14} /> Delete History</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function formatRelativeTime(timestamp: number) {
  const date = new Date(timestamp);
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

export default DownloadRow;
