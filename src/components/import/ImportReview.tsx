import React from 'react';
import { AlertTriangle, Check, ChevronRight } from 'lucide-react';

interface Props {
  result: {
    resume: any;
    warnings: Array<{ field: string; message: string }>;
    source: string;
  };
  onConfirm: () => void;
  onCancel: () => void;
}

const ImportReview: React.FC<Props> = ({ result, onConfirm, onCancel }) => {
  const { resume, warnings } = result;

  const getFieldLabel = (field: string) => {
    const labels: Record<string, string> = {
      personalInfo: 'Personal Information',
      experience: 'Experience',
      education: 'Education',
      skills: 'Skills',
      projects: 'Projects',
      certifications: 'Certifications',
      languages: 'Languages',
    };
    return labels[field] || field;
  };

  const summaryItems = [
    { label: 'Personal Information', hasData: !!resume.personalInfo?.fullName, detail: resume.personalInfo?.fullName || '' },
    { label: 'Experience', hasData: resume.experience?.length > 0, detail: `${resume.experience?.length || 0} entries` },
    { label: 'Education', hasData: resume.education?.length > 0, detail: `${resume.education?.length || 0} entries` },
    { label: 'Skills', hasData: resume.skills?.length > 0, detail: `${resume.skills?.length || 0} skills` },
    { label: 'Projects', hasData: resume.projects?.length > 0, detail: `${resume.projects?.length || 0} projects` },
    { label: 'Certifications', hasData: resume.certifications?.length > 0, detail: `${resume.certifications?.length || 0} certifications` },
    { label: 'Languages', hasData: resume.languages?.length > 0, detail: `${resume.languages?.length || 0} languages` },
  ];

  return (
    <div className="auth-modal-overlay" onClick={onCancel}>
      <div className="auth-modal import-review-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="auth-title">Resume Imported</h2>
        <p className="auth-subtitle">Review the extracted information before opening it in the editor.</p>

        <div className="import-review-summary">
          {summaryItems.map((item) => (
            <div key={item.label} className={`import-review-item ${item.hasData ? 'import-review-item-success' : 'import-review-item-missing'}`}>
              <div className="import-review-item-left">
                {item.hasData ? <Check size={16} className="import-review-check" /> : <AlertTriangle size={16} className="import-review-warning" />}
                <span className="import-review-label">{item.label}</span>
              </div>
              <span className="import-review-detail">{item.detail || 'Not detected'}</span>
            </div>
          ))}
        </div>

        {warnings.length > 0 && (
          <div className="import-warnings">
            <div className="import-warnings-header">
              <AlertTriangle size={16} />
              <span>Warnings</span>
            </div>
            {warnings.map((w, i) => (
              <div key={i} className="import-warning-item">
                <span className="import-warning-field">{getFieldLabel(w.field)}</span>
                <span className="import-warning-message">{w.message}</span>
              </div>
            ))}
          </div>
        )}

        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onCancel}>Cancel</button>
          <button className="btn btn-auth-primary" onClick={onConfirm}>
            Import & Open Resume
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportReview;
