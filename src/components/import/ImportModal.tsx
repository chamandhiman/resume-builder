import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle, Loader2 } from 'lucide-react';
import { importResume, ResumeImportResult } from '../../services/import';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onImported: (result: ResumeImportResult) => void;
}

const ImportModal: React.FC<Props> = ({ isOpen, onClose, onImported }) => {
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFile = useCallback(async (file: File) => {
    setLoading(true);
    setError('');
    try {
      const result = await importResume(file);
      onImported(result);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import resume.');
    } finally {
      setLoading(false);
    }
  }, [onImported, onClose]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  }, [handleFile]);

  if (!isOpen) return null;

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="auth-title">Import Existing Resume</h2>
        <p className="auth-subtitle">Upload your current resume and we'll organize its content into an editable resume.</p>

        {error && (
          <div className="auth-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div
          className={`import-dropzone ${dragActive ? 'import-dropzone-active' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
        >
          <div className="import-dropzone-content">
            {loading ? (
              <Loader2 size={40} className="import-dropzone-icon import-spin" />
            ) : (
              <Upload size={40} className="import-dropzone-icon" />
            )}
            <p className="import-dropzone-text">
              {loading ? 'Analyzing your resume...' : 'Drop file here'}
            </p>
            <p className="import-dropzone-subtext">or</p>
            <label className="btn btn-auth-primary import-browse-label">
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleInputChange}
                disabled={loading}
                style={{ display: 'none' }}
              />
              Browse Files
            </label>
            <p className="import-dropzone-hint">PDF, DOCX up to 10 MB</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
