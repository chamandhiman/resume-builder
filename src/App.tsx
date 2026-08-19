import React, { useState, useEffect, useCallback } from 'react';
import TemplateRenderer from './components/templates/TemplateRenderer';
import { useResume } from './hooks/useResume';
import { exportService, ExportResult } from './services/exportService';
import Header from './components/layout/Header';
import TemplatePanel from './components/layout/TemplatePanel';
import Toolbar from './components/layout/Toolbar';
import Drawer from './components/layout/Drawer';
import { AuthProvider, useAuth } from './hooks/useAuth';
import AuthModal from './components/auth/AuthModal';
import { ResumeData } from './types';
import { resumeStorage } from './services/resumeStorage';
import { cloudResumeService } from './services/cloudResumeService';
import { ResumeProvider } from './context/ResumeProvider';
import ImportModal from './components/import/ImportModal';
import ImportReview from './components/import/ImportReview';
import { ResumeImportResult } from './services/import';

interface EditorProps {
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}

const EditorInner: React.FC<EditorProps> = ({ drawerOpen, onToggleDrawer }) => {
  const { resume, saveStatus, setTemplateId, undo, redo, canUndo, canRedo, replaceResume } = useResume();
  const { isAuthenticated, user } = useAuth();
  const [zoom, setZoom] = useState<number>(1);
  const [authOpen, setAuthOpen] = useState<boolean>(false);
  const [showSavePrompt, setShowSavePrompt] = useState<boolean>(false);
  const [promptLoading, setPromptLoading] = useState<boolean>(false);
  const [importOpen, setImportOpen] = useState<boolean>(false);
  const [importResult, setImportResult] = useState<ResumeImportResult | null>(null);
  const [exportStatus, setExportStatus] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null });
  const [preview, setPreview] = useState(false);
  const resumeRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLDivElement | null>(null);

  const fitZoom = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      setZoom(1);
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const a4Width = 794;
    const a4Height = 1123;
    const padding = 48;
    const availableWidth = rect.width - padding;
    const availableHeight = rect.height - padding;
    const scaleX = availableWidth / a4Width;
    const scaleY = availableHeight / a4Height;
    const scale = Math.min(scaleX, scaleY, 1.5);
    setZoom(Math.max(0.3, Math.min(2, scale)));
  }, []);

  useEffect(() => {
    if (preview) {
      fitZoom();
    }
  }, [preview, fitZoom]);

  const togglePreview = useCallback(() => {
    setPreview((p) => !p);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    const hasLocal = resumeStorage.hasLocalResume();
    if (hasLocal) {
      setShowSavePrompt(true);
    }
  }, [isAuthenticated]);

  const handleExport = async (format: 'pdf' | 'docx' | 'txt' | 'html') => {
    setExportStatus({ loading: true, error: null });
    const result: ExportResult = await exportService.export(format, resume, resumeRef.current, resume.personalInfo?.fullName || 'resume');
    setExportStatus({ loading: false, error: result.success ? null : (result.error || 'Export failed.') });
  };

  const exportPDF = () => handleExport('pdf');
  const exportDocx = () => handleExport('docx');
  const exportTXT = () => handleExport('txt');
  const exportHTML = () => handleExport('html');

  const handleSaveToCloud = async () => {
    if (!user) return;
    setPromptLoading(true);
    try {
      const data = resumeStorage.load();
      await cloudResumeService.createCloudResume(user.uid, data);
    } catch {
      // ignore
    } finally {
      setPromptLoading(false);
      setShowSavePrompt(false);
    }
  };

  const handleImported = (result: ResumeImportResult) => {
    setImportResult(result);
  };

  const handleConfirmImport = () => {
    if (!importResult) return;
    const newResume: ResumeData = {
      ...importResult.resume,
      id: importResult.resume.id || resume.id,
    };
    replaceResume(newResume);
    setImportResult(null);
  };

  const handleCancelImport = () => {
    setImportResult(null);
  };

  return (
    <>
      {!preview && (
        <Header
          resumeTitle={`${resume?.personalInfo?.fullName || 'Untitled'} — ${resume?.personalInfo?.jobTitle || 'Resume'}`}
          onExportPDF={exportPDF}
          onExportDOCX={exportDocx}
          onExportTXT={exportTXT}
          onExportHTML={exportHTML}
          onToggleMenu={onToggleDrawer}
          onOpenAuth={() => setAuthOpen(true)}
          saveStatus={saveStatus}
          exportStatus={exportStatus}
        />
      )}

      <div className="app-body">
        {!preview && (
          <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} />
        )}

        <div className="app-content">
          {!preview && (
          <Toolbar
            zoom={zoom}
            setZoom={setZoom}
            onUndo={undo}
            onRedo={redo}
            canUndo={canUndo}
            canRedo={canRedo}
            onPreview={togglePreview}
            onFit={fitZoom}
          />
          )}

          <div className="main-content" ref={canvasRef}>
            <div className="canvas-area">
              <div className="resume-canvas-wrapper" style={{ transform: `scale(${zoom})` }}>
                <div ref={resumeRef} className="resume-a4">
                  <TemplateRenderer templateId={resume.templateId} resume={resume} />
                </div>
              </div>
            </div>

            {!preview && (
              <TemplatePanel
                selected={resume.templateId}
                onSelect={(t) => setTemplateId(t)}
              />
            )}
          </div>
        </div>
      </div>

      {preview && (
        <button className="preview-exit-btn" onClick={togglePreview} title="Exit preview">
          Exit Preview
        </button>
      )}

      {showSavePrompt && (
        <div className="auth-modal-overlay">
          <div className="auth-modal">
            <h3 className="auth-title">Save your local resume?</h3>
            <p className="auth-subtitle">
              We found a local resume. Would you like to save it to your cloud account so you can access it from any device?
            </p>
            <div className="modal-actions" style={{ marginTop: 16 }}>
              <button className="btn btn-auth-primary" onClick={handleSaveToCloud} disabled={promptLoading}>
                {promptLoading ? 'Saving...' : 'Save to Cloud'}
              </button>
              <button className="btn btn-outline" onClick={() => setShowSavePrompt(false)} disabled={promptLoading}>
                Keep Local
              </button>
            </div>
          </div>
        </div>
      )}

      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />

      {importResult && (
        <ImportReview result={importResult} onConfirm={handleConfirmImport} onCancel={handleCancelImport} />
      )}

      {exportStatus.error && (
        <div className="auth-modal-overlay">
          <div className="auth-modal">
            <h3 className="auth-title">Export Failed</h3>
            <p className="auth-subtitle">{exportStatus.error}</p>
            <div className="modal-actions" style={{ marginTop: 16 }}>
              <button className="btn btn-auth-primary" onClick={() => setExportStatus({ loading: false, error: null })}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const App: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState<boolean>(true);

  return (
    <AuthProvider>
      <div className={`app-layout ${drawerOpen ? 'app-layout-sidebar-open' : ''}`}>
        <ResumeProvider>
          <EditorInner drawerOpen={drawerOpen} onToggleDrawer={() => setDrawerOpen((s) => !s)} />
        </ResumeProvider>
      </div>
    </AuthProvider>
  );
};

export default App;