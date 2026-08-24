import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
import { createTemplateStarterBlocks, createResumeFromTemplate } from './data/templates/templateStarterData';
import { paragraphBlock } from './services/resumeBlocks';
import { cloudResumeService } from './services/cloudResumeService';
import { coverLetterStorage } from './services/coverLetterStorage';
import { cloudCoverLetterService } from './services/cloudCoverLetterService';
import { jobTrackerStorage } from './services/jobTrackerStorage';
import { cloudJobTrackerService } from './services/cloudJobTrackerService';
import { ResumeProvider } from './context/ResumeProvider';
import ImportModal from './components/import/ImportModal';
import ImportReview from './components/import/ImportReview';
import { ResumeImportResult } from './services/import';
import Dashboard from './pages/Dashboard';
import MyResumes from './pages/MyResumes';
import MyDownloads from './pages/MyDownloads';
import Templates from './pages/Templates';
import Categories from './pages/Categories';
import CoverLetters from './pages/CoverLetters';
import JobTracker from './pages/JobTracker';
import { templateRegistry, getFreeTemplates } from './data/templates/templateRegistry';
import ErrorBoundary from './components/common/ErrorBoundary';

type AppPage = 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'job-tracker' | 'editor';

interface EditorProps {
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  page: AppPage;
  onNavigate: (page: AppPage, categoryFilter?: string) => void;
}

const EditorInner: React.FC<EditorProps> = ({ drawerOpen, onToggleDrawer, page, onNavigate }) => {
  const { resume, saveStatus, setTemplateId, undo, redo, canUndo, canRedo, replaceResume, createNewBlankResume, addBlockAfter } = useResume();
  const { isAuthenticated, user } = useAuth();
  const [zoom, setZoom] = useState<number>(1);
  const [authOpen, setAuthOpen] = useState<boolean>(false);
  const [authLoginPrompt, setAuthLoginPrompt] = useState<{ title: string; subtitle: string } | undefined>(undefined);
  const [importOpen, setImportOpen] = useState<boolean>(false);
  const [importResult, setImportResult] = useState<ResumeImportResult | null>(null);
  const [exportStatus, setExportStatus] = useState<{ loading: boolean; error: string | null }>({ loading: false, error: null });
  const [preview, setPreview] = useState(false);
  const resumeRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLDivElement | null>(null);
  const [templateChosen, setTemplateChosen] = useState(false);
  const templateChosenRef = React.useRef(false);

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

  const handleExport = async (format: 'pdf' | 'docx' | 'txt' | 'html') => {
    if (!isAuthenticated) {
      setAuthLoginPrompt({ title: 'Please Login to download', subtitle: "It's free." });
      setAuthOpen(true);
      return;
    }
    setExportStatus({ loading: true, error: null });
    const result: ExportResult = await exportService.export(format, resume, resumeRef.current, resume.personalInfo?.fullName || 'resume');
    setExportStatus({ loading: false, error: result.success ? null : (result.error || 'Export failed.') });
  };

  const exportPDF = () => handleExport('pdf');
  const exportDocx = () => handleExport('docx');
  const exportTXT = () => handleExport('txt');
  const exportHTML = () => handleExport('html');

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

  const handleCreateNew = useCallback(() => {
    createNewBlankResume();
    onNavigate('editor');
  }, [createNewBlankResume, onNavigate]);

  const [pendingTemplateId, setPendingTemplateId] = useState<string>(resume.templateId);

  useEffect(() => {
    setPendingTemplateId(resume.templateId);
  }, [resume.templateId]);

  const handleChooseTemplate = useCallback(() => {
    if (!pendingTemplateId) return;

    const isEmptyResume =
      (!resume.personalInfo.fullName && !resume.summary && resume.experience.length === 0 && resume.education.length === 0 && resume.skills.length === 0 && resume.projects.length === 0 && resume.certifications.length === 0 && resume.languages.length === 0 && resume.customSections.length === 0) &&
      (!resume.blocks || resume.blocks.length === 0);

    if (isEmptyResume) {
      const starterBlocks = createTemplateStarterBlocks(pendingTemplateId);
      const updated: ResumeData = {
        ...resume,
        templateId: pendingTemplateId,
        blocks: starterBlocks,
        updatedAt: new Date().toISOString(),
      };
      console.log('[CHOOSE_TEMPLATE]', {
        resumeId: updated.id,
        templateId: updated.templateId,
        blocksLength: updated.blocks?.length,
        blocks: updated.blocks?.map(b => ({ id: b.id, type: b.type, contentPreview: typeof b.content === 'string' ? b.content.slice(0, 40) : Array.isArray(b.content) ? `[${b.content.length} items]` : typeof b.content })),
      });
      replaceResume(updated);
    } else {
      if (pendingTemplateId !== resume.templateId) {
        setTemplateId(pendingTemplateId);
      }
    }

    setTemplateChosen(true);
    templateChosenRef.current = true;
  }, [pendingTemplateId, resume, setTemplateId, replaceResume]);

  const handleEditResume = useCallback((resumeData: ResumeData) => {
    replaceResume(resumeData);
    onNavigate('editor');
  }, [onNavigate, replaceResume]);

  const isBlank = !templateChosen && !resume.personalInfo.fullName && !resume.summary && resume.experience.length === 0 && (!resume.blocks || resume.blocks.length === 0);

  useEffect(() => {
    console.log('[EditorInner RENDER]', {
      page,
      hasResume: !!resume,
      resumeId: resume?.id,
      resumeTemplateId: resume?.templateId,
      hasBlocks: !!resume?.blocks,
      blocksLength: resume?.blocks?.length,
      blocksIsArray: Array.isArray(resume?.blocks),
      isBlank,
      preview,
    });
  }, [resume, page, preview, isBlank]);

  if (page === 'dashboard') {
    return (
      <>
        <Header
          pageTitle="Dashboard"
          onExportPDF={exportPDF}
          onExportDOCX={exportDocx}
          onExportTXT={exportTXT}
          onExportHTML={exportHTML}
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
          exportStatus={exportStatus}
        />
        <div className="app-body">
          <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} activeItem="dashboard" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} />
          <div className="app-content">
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <Dashboard
                  onCreateNew={handleCreateNew}
                  onImport={() => setImportOpen(true)}
                  onEditResume={handleEditResume}
                  onBrowseTemplates={() => {}}
                  onCreateCoverLetter={() => onNavigate('cover-letters')}
                  onCreateJob={() => onNavigate('job-tracker')}
                  onViewAllResumes={() => onNavigate('resumes')}
                  onRequireAuth={() => { setAuthLoginPrompt({ title: 'Please Login to download', subtitle: "It's free." }); setAuthOpen(true); }}
                />
              </div>
            </div>
          </div>
        </div>
        <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setAuthLoginPrompt(undefined); }} loginPrompt={authLoginPrompt} />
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
  }

  if (page === 'resumes') {
    return (
      <>
        <Header
          pageTitle="My Resumes"
          onExportPDF={exportPDF}
          onExportDOCX={exportDocx}
          onExportTXT={exportTXT}
          onExportHTML={exportHTML}
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
          exportStatus={exportStatus}
        />
        <div className="app-body">
          <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} activeItem="my-resumes" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} />
          <div className="app-content">
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <MyResumes onNavigate={onNavigate} />
              </div>
            </div>
          </div>
        </div>
        <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setAuthLoginPrompt(undefined); }} loginPrompt={authLoginPrompt} />
        <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />
        {importResult && (
          <ImportReview result={importResult} onConfirm={handleConfirmImport} onCancel={handleCancelImport} />
        )}
      </>
    );
  }

  if (page === 'downloads') {
    return (
      <>
        <Header
          pageTitle="My Downloads"
          onExportPDF={exportPDF}
          onExportDOCX={exportDocx}
          onExportTXT={exportTXT}
          onExportHTML={exportHTML}
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
          exportStatus={exportStatus}
        />
        <div className="app-body">
          <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} activeItem="my-downloads" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} />
          <div className="app-content">
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <MyDownloads onNavigate={onNavigate} />
              </div>
            </div>
          </div>
        </div>
        <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setAuthLoginPrompt(undefined); }} loginPrompt={authLoginPrompt} />
        <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />
        {importResult && (
          <ImportReview result={importResult} onConfirm={handleConfirmImport} onCancel={handleCancelImport} />
        )}
      </>
    );
  }

  if (page === 'templates') {
    return (
      <>
        <Header
          pageTitle="Templates"
          onExportPDF={exportPDF}
          onExportDOCX={exportDocx}
          onExportTXT={exportTXT}
          onExportHTML={exportHTML}
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
          exportStatus={exportStatus}
        />
        <div className="app-body">
          <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} activeItem="templates" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} />
          <div className="app-content">
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <Templates onNavigate={onNavigate} onUseTemplate={(template) => { handleEditResume(createResumeFromTemplate(template.id)); }} />
              </div>
            </div>
          </div>
        </div>
        <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setAuthLoginPrompt(undefined); }} loginPrompt={authLoginPrompt} />
        <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />
        {importResult && (
          <ImportReview result={importResult} onConfirm={handleConfirmImport} onCancel={handleCancelImport} />
        )}
      </>
    );
  }

  if (page === 'categories') {
    return (
      <>
        <Header
          pageTitle="Categories"
          onExportPDF={exportPDF}
          onExportDOCX={exportDocx}
          onExportTXT={exportTXT}
          onExportHTML={exportHTML}
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
          exportStatus={exportStatus}
        />
        <div className="app-body">
          <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} activeItem="categories" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} />
          <div className="app-content">
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <Categories onNavigate={onNavigate} />
              </div>
            </div>
          </div>
        </div>
        <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setAuthLoginPrompt(undefined); }} loginPrompt={authLoginPrompt} />
        <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />
        {importResult && (
          <ImportReview result={importResult} onConfirm={handleConfirmImport} onCancel={handleCancelImport} />
        )}
      </>
    );
  }

  if (page === 'cover-letters') {
    return (
      <>
        <Header
          pageTitle="Cover Letters"
          onExportPDF={exportPDF}
          onExportDOCX={exportDocx}
          onExportTXT={exportTXT}
          onExportHTML={exportHTML}
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
          exportStatus={exportStatus}
        />
        <div className="app-body">
          <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} activeItem="cover-letters" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} />
          <div className="app-content">
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <CoverLetters onNavigate={onNavigate} />
              </div>
            </div>
          </div>
        </div>
        <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setAuthLoginPrompt(undefined); }} loginPrompt={authLoginPrompt} />
        <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />
        {importResult && (
          <ImportReview result={importResult} onConfirm={handleConfirmImport} onCancel={handleCancelImport} />
        )}
      </>
    );
  }

  if (page === 'job-tracker') {
    return (
      <>
        <Header
          pageTitle="Job Tracker"
          onExportPDF={exportPDF}
          onExportDOCX={exportDocx}
          onExportTXT={exportTXT}
          onExportHTML={exportHTML}
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
          exportStatus={exportStatus}
        />
        <div className="app-body">
          <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} activeItem="job-tracker" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} />
          <div className="app-content">
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <JobTracker onNavigate={onNavigate} />
              </div>
            </div>
          </div>
        </div>
        <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setAuthLoginPrompt(undefined); }} loginPrompt={authLoginPrompt} />
        <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />
        {importResult && (
          <ImportReview result={importResult} onConfirm={handleConfirmImport} onCancel={handleCancelImport} />
        )}
      </>
    );
  }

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
           saveStatus={saveStatus}
          exportStatus={exportStatus}
        />
      )}

      <div className="app-body">
        {!preview && (
          <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} activeItem="editor" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} />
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
                {isBlank && !preview ? (
                  <div className="resume-a4" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '800px', background: '#fff' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#1a1a1a', marginBottom: '8px' }}>Your resume starts here</h2>
                    <p style={{ fontSize: '14px', color: '#666', marginBottom: '24px', textAlign: 'center', maxWidth: '400px' }}>
                      Add your first section to begin building your resume.
                    </p>
                    <button className="btn btn-primary" onClick={() => setPendingTemplateId(resume.templateId)}>
                      Choose Template
                    </button>
                    <button className="btn btn-outline" style={{ marginTop: '12px' }} onClick={() => {}}>
                      Start from Blank
                    </button>
                  </div>
                ) : (
                  <div ref={resumeRef} className="resume-a4">
                    {resume && resume.blocks ? (
                      <ErrorBoundary
                        fallback={
                          <div style={{ padding: 24, textAlign: 'center', color: '#666' }}>
                            <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>This section could not be rendered.</p>
                            <button
                              onClick={() => window.location.reload()}
                              style={{
                                padding: '6px 12px',
                                borderRadius: 4,
                                border: '1px solid #6366F1',
                                background: '#6366F1',
                                color: '#fff',
                                cursor: 'pointer',
                                fontSize: 12,
                              }}
                            >
                              Retry
                            </button>
                          </div>
                        }
                      >
                        {resume.blocks.length === 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '800px', background: '#fff' }}>
                            <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>No blocks yet. Add your first block to begin.</p>
                            <button className="btn btn-primary" onClick={() => addBlockAfter('start', paragraphBlock('Click to edit...'))}>
                              + Add Block
                            </button>
                          </div>
                        ) : (
                          <TemplateRenderer templateId={resume.templateId} resume={resume} />
                        )}
                      </ErrorBoundary>
                    ) : (
                      <div style={{ padding: 24, textAlign: 'center', color: '#666' }}>
                        <p>Loading resume...</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {!preview && (
              <TemplatePanel
                selected={pendingTemplateId}
                onSelect={setPendingTemplateId}
                onChoose={handleChooseTemplate}
                appliedTemplateId={resume.templateId}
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

      <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setAuthLoginPrompt(undefined); }} loginPrompt={authLoginPrompt} />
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
  const [page, setPage] = useState<AppPage>('dashboard');

  return (
    <AuthProvider>
      <div className={`app-layout ${drawerOpen ? 'app-layout-sidebar-open' : ''}`}>
        <ResumeProvider>
          <EditorInner drawerOpen={drawerOpen} onToggleDrawer={() => setDrawerOpen((s) => !s)} page={page} onNavigate={setPage} />
        </ResumeProvider>
      </div>
    </AuthProvider>
  );
};

export default App;
