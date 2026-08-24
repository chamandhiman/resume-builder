import React, { useEffect, useRef, useState } from 'react';
import { CoverLetter } from '../../types';
import { useResume } from '../../hooks/useResume';
import CoverLetterPreview from './CoverLetterPreview';

interface Props {
  coverLetter: CoverLetter;
  onChange: (coverLetter: CoverLetter) => void;
  onBack: () => void;
  onDelete?: () => void;
  onDownloadPDF?: () => void;
  onDownloadDOCX?: () => void;
}

const CoverLetterEditor: React.FC<Props> = ({ coverLetter, onChange, onBack, onDelete, onDownloadPDF, onDownloadDOCX }) => {
  const { resume } = useResume();
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const timerRef = useRef<number | null>(null);

  const update = (patch: Partial<CoverLetter>) => {
    onChange({ ...coverLetter, ...patch, updatedAt: new Date().toISOString() });
  };

  const handleChange = (field: keyof CoverLetter, value: string) => {
    update({ [field]: value });
  };

  const handlePrefillFromResume = () => {
    if (!resume) return;
    update({
      senderName: resume.personalInfo.fullName || coverLetter.senderName,
      senderEmail: resume.personalInfo.email || coverLetter.senderEmail,
      senderPhone: resume.personalInfo.phone || coverLetter.senderPhone,
    });
  };

  useEffect(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setSaveStatus('saving');
    timerRef.current = window.setTimeout(() => {
      setSaveStatus('saved');
    }, 800);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [coverLetter.updatedAt]);

  return (
    <div className="cover-letter-editor">
      <div className="cover-letter-editor-toolbar">
        <button className="btn btn-outline" onClick={onBack}>← Back</button>
        <div className="cover-letter-editor-toolbar-actions">
          <span className={`cover-letter-save-status ${saveStatus}`}>{saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? 'Saved' : 'Save failed'}</span>
          {onDownloadPDF && <button className="btn btn-outline" onClick={onDownloadPDF}>PDF</button>}
          {onDownloadDOCX && <button className="btn btn-outline" onClick={onDownloadDOCX}>DOCX</button>}
          {onDelete && <button className="btn btn-outline" onClick={onDelete}>Delete</button>}
        </div>
      </div>

      <div className="cover-letter-editor-layout">
        <div className="cover-letter-editor-form">
          <div className="cover-letter-field">
            <label>Title</label>
            <input value={coverLetter.title} onChange={(e) => handleChange('title', e.target.value)} />
          </div>

          <div className="cover-letter-field-row">
            <div className="cover-letter-field">
              <label>Recipient Name</label>
              <input value={coverLetter.recipientName} onChange={(e) => handleChange('recipientName', e.target.value)} />
            </div>
            <div className="cover-letter-field">
              <label>Company Name</label>
              <input value={coverLetter.companyName} onChange={(e) => handleChange('companyName', e.target.value)} />
            </div>
          </div>

          <div className="cover-letter-field">
            <label>Job Title</label>
            <input value={coverLetter.jobTitle} onChange={(e) => handleChange('jobTitle', e.target.value)} />
          </div>

          <div className="cover-letter-field">
            <label>Job Description</label>
            <textarea value={coverLetter.jobDescription} onChange={(e) => handleChange('jobDescription', e.target.value)} rows={3} />
          </div>

          <div className="cover-letter-field">
            <label>Sender Name</label>
            <input value={coverLetter.senderName} onChange={(e) => handleChange('senderName', e.target.value)} />
          </div>

          <div className="cover-letter-field-row">
            <div className="cover-letter-field">
              <label>Sender Email</label>
              <input value={coverLetter.senderEmail} onChange={(e) => handleChange('senderEmail', e.target.value)} />
            </div>
            <div className="cover-letter-field">
              <label>Sender Phone</label>
              <input value={coverLetter.senderPhone} onChange={(e) => handleChange('senderPhone', e.target.value)} />
            </div>
          </div>

          <div className="cover-letter-field">
            <label>Opening</label>
            <textarea value={coverLetter.opening} onChange={(e) => handleChange('opening', e.target.value)} rows={3} />
          </div>

          <div className="cover-letter-field">
            <label>Body</label>
            <textarea value={coverLetter.body} onChange={(e) => handleChange('body', e.target.value)} rows={6} />
          </div>

          <div className="cover-letter-field">
            <label>Closing</label>
            <textarea value={coverLetter.closing} onChange={(e) => handleChange('closing', e.target.value)} rows={3} />
          </div>

          {resume && (
            <button type="button" className="btn btn-outline" onClick={handlePrefillFromResume} style={{ marginTop: 8 }}>
              Prefill from Resume
            </button>
          )}
        </div>

        <div className="cover-letter-editor-preview">
          <CoverLetterPreview coverLetter={coverLetter} />
        </div>
      </div>
    </div>
  );
};

export default CoverLetterEditor;
