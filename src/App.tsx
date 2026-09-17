import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import TemplateRenderer from './components/templates/TemplateRenderer';
import { useResume } from './hooks/useResume';
import { useActiveEditable, getLastActiveBlockId, getActiveEditableElement } from './hooks/useActiveEditable';
import { applyTextStyle, applyBlockStyle, getComputedStyleValues } from './utils/applyTextStyle';
import { extractFontFamilyFromCss } from './config/fonts';
import { exportService, ExportResult } from './services/exportService';
import Header from './components/layout/Header';
import TemplatePanel from './components/layout/TemplatePanel';
import Toolbar from './components/layout/Toolbar';
import Drawer from './components/layout/Drawer';
import WidgetPanel from './components/editor/WidgetPanel';
import { AuthProvider, useAuth } from './hooks/useAuth';
import AuthModal from './components/auth/AuthModal';
import DeleteAccountDialog from './components/layout/DeleteAccountDialog';
import { ResumeData, ResumeBlock, generateId } from './types';
import { resumeStorage } from './services/resumeStorage';
import { paragraphBlock } from './services/resumeBlocks';
import { cloudResumeService } from './services/cloudResumeService';
import { coverLetterStorage } from './services/coverLetterStorage';
import { cloudCoverLetterService } from './services/cloudCoverLetterService';
import { cloudJobTrackerService } from './services/cloudJobTrackerService';
import { ResumeProvider } from './context/ResumeProvider';
import { CanvasDnDProvider } from './context/CanvasDnDContext';
import ImportModal from './components/import/ImportModal';
import ImportReview from './components/import/ImportReview';
import { ResumeImportResult } from './services/import';
import Dashboard from './pages/Dashboard';
import MyResumes from './pages/MyResumes';
import MyDownloads from './pages/MyDownloads';
import Templates from './pages/Templates';
import Categories from './pages/Categories';
import CoverLetters from './pages/CoverLetters';
import { paginateResumeBlocks } from './utils/resumePagination';
import JobTracker from './pages/JobTracker';
import SettingsPage from './pages/Settings';
import { templateRegistry, getFreeTemplates, getTemplateById } from './data/templates/templateRegistry';
import ErrorBoundary from './components/common/ErrorBoundary';
import {
  Plus,
  LayoutTemplate,
  Type,
  Download,
  MoreHorizontal,
  Undo2,
  Redo2,
  X,
  PanelLeftClose,
  ChevronDown,
  FileText,
  Sparkles,
  Settings,
  Save,
  Eye,
  Share2,
  Search,
} from 'lucide-react';

type AppPage = 'dashboard' | 'resumes' | 'downloads' | 'templates' | 'categories' | 'cover-letters' | 'job-tracker' | 'settings' | 'editor';

interface EditorProps {
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  page: AppPage;
  onNavigate: (page: AppPage, categoryFilter?: string) => void;
  sidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
}

const MobileBottomBar: React.FC<{
  onOpenTemplates: () => void;
  onOpenWidgets: () => void;
  onOpenFormat: () => void;
  onOpenMore: () => void;
}> = ({ onOpenTemplates, onOpenWidgets, onOpenFormat, onOpenMore }) => {
  return (
    <div className="mobile-bottom-bar">
      <button className="mobile-bottom-bar-btn" onClick={onOpenTemplates} aria-label="Templates">
        <FileText size={20} />
        Template
      </button>
      <div className="mobile-bottom-bar-divider" />
      <button className="mobile-bottom-bar-btn" onClick={onOpenWidgets} aria-label="Widgets">
        <LayoutTemplate size={20} />
        Widgets
      </button>
      <div className="mobile-bottom-bar-divider" />
      <button className="mobile-bottom-bar-btn" onClick={onOpenFormat} aria-label="Format">
        <Type size={20} />
        Format
      </button>
      <div className="mobile-bottom-bar-divider" />
      <button className="mobile-bottom-bar-btn" onClick={onOpenMore} aria-label="More options">
        <MoreHorizontal size={20} />
        More
      </button>
    </div>
  );
};

MobileBottomBar.displayName = 'MobileBottomBar';

const MobileOverflowMenu: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  onPreview: () => void;
  onExportPDF: () => void;
  onExportDOCX: () => void;
  onExportTXT: () => void;
  onExportHTML: () => void;
  onSettings: () => void;
  onExit: () => void;
  exportStatus?: { loading: boolean; error: string | null };
}> = ({ open, onClose, onSave, onPreview, onExportPDF, onExportDOCX, onExportTXT, onExportHTML, onSettings, onExit, exportStatus }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const handleAction = (action: () => void) => {
    action();
    onClose();
  };

  return (
    <>
      <div
        className={`mobile-drawer-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={`mobile-overflow-menu ${open ? 'open' : ''}`} ref={menuRef} role="dialog" aria-label="More options">
        <div className="mobile-overflow-menu-header">
          <span className="mobile-overflow-menu-title">Menu</span>
          <button className="mobile-overflow-menu-close" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <div className="mobile-overflow-menu-body">
          <button className="mobile-overflow-menu-item" onClick={() => handleAction(onSave)}>
            <Save size={20} />
            Save
          </button>
          <button className="mobile-overflow-menu-item" onClick={() => handleAction(onPreview)}>
            <Eye size={20} />
            Preview
          </button>
          <div className="mobile-overflow-menu-divider" />
          <div style={{ padding: '8px 16px 4px', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
            Export
          </div>
          <button className="mobile-overflow-menu-item" onClick={() => handleAction(onExportPDF)} disabled={exportStatus?.loading}>
            <FileText size={20} />
            PDF
          </button>
          <button className="mobile-overflow-menu-item" onClick={() => handleAction(onExportDOCX)} disabled={exportStatus?.loading}>
            <FileText size={20} />
            DOCX
          </button>
          <button className="mobile-overflow-menu-item" onClick={() => handleAction(onExportTXT)} disabled={exportStatus?.loading}>
            <FileText size={20} />
            TXT
          </button>
          <button className="mobile-overflow-menu-item" onClick={() => handleAction(onExportHTML)} disabled={exportStatus?.loading}>
            <FileText size={20} />
            HTML
          </button>
          <div className="mobile-overflow-menu-divider" />
          <button className="mobile-overflow-menu-item" onClick={() => handleAction(onSettings)}>
            <Settings size={20} />
            Settings
          </button>
          <button className="mobile-overflow-menu-item" onClick={() => handleAction(onExit)}>
            <PanelLeftClose size={20} />
            Exit Editor
          </button>
        </div>
      </div>
    </>
  );
};

MobileOverflowMenu.displayName = 'MobileOverflowMenu';

const MobileFormatSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  fontFamily: string;
  fontSize: string;
  activeFormats: { bold: boolean; italic: boolean; underline: boolean; alignLeft: boolean; alignCenter: boolean; alignRight: boolean; justify: boolean };
  ready: boolean;
  onFontChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onSizeChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onBold: () => void;
  onItalic: () => void;
  onUnderline: () => void;
  onAlignLeft: () => void;
  onAlignCenter: () => void;
  onAlignRight: () => void;
  onJustify: () => void;
  onColor: () => void;
  onTextStyle: () => void;
}> = ({ open, onClose, fontFamily, fontSize, activeFormats, ready, onFontChange, onSizeChange, onBold, onItalic, onUnderline, onAlignLeft, onAlignCenter, onAlignRight, onJustify, onColor, onTextStyle }) => {
  const fontRegistry = [
    { id: 'poppins', family: 'Poppins' },
    { id: 'inter', family: 'Inter' },
    { id: 'roboto', family: 'Roboto' },
    { id: 'opensans', family: 'Open Sans' },
    { id: 'lato', family: 'Lato' },
    { id: 'montserrat', family: 'Montserrat' },
  ];

  return (
    <>
      <div
        className={`mobile-bottom-sheet-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={`mobile-bottom-sheet ${open ? 'open' : ''}`} role="dialog" aria-label="Format">
        <div className="mobile-bottom-sheet-handle" />
        <div className="mobile-bottom-sheet-header">
          <span className="mobile-bottom-sheet-title">Format</span>
          <button type="button" onClick={onClose} className="mobile-bottom-sheet-close" aria-label="Close format">
            <X size={20} />
          </button>
        </div>
        <div className="mobile-bottom-sheet-body">
          {!ready ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
              Select a text or section to format.
            </div>
          ) : (
            <>
              <div className="mobile-format-sheet-section">
                <div className="mobile-format-sheet-label">Font</div>
                <select className="mobile-typography-select" value={fontFamily} onChange={onFontChange} aria-label="Font family">
                  {fontRegistry.map((font) => (
                    <option key={font.id} value={font.id}>{font.family}</option>
                  ))}
                </select>
              </div>
              <div className="mobile-format-sheet-section">
                <div className="mobile-format-sheet-label">Size</div>
                <select className="mobile-typography-select" value={fontSize} onChange={onSizeChange} aria-label="Font size">
                  {[10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48].map((s) => (
                    <option key={s} value={s}>{s}px</option>
                  ))}
                </select>
              </div>
              <div className="mobile-format-sheet-section">
                <div className="mobile-format-sheet-label">Style</div>
                <div className="mobile-format-sheet-row">
                  <button className={`mobile-typography-btn ${activeFormats.bold ? 'active' : ''}`} onClick={onBold} aria-label="Bold" title="Bold">
                    <Type size={18} style={{ fontWeight: 700 }} />
                  </button>
                  <button className={`mobile-typography-btn ${activeFormats.italic ? 'active' : ''}`} onClick={onItalic} aria-label="Italic" title="Italic">
                    <Type size={18} style={{ fontStyle: 'italic' }} />
                  </button>
                  <button className={`mobile-typography-btn ${activeFormats.underline ? 'active' : ''}`} onClick={onUnderline} aria-label="Underline" title="Underline">
                    <Type size={18} style={{ textDecoration: 'underline' }} />
                  </button>
                </div>
              </div>
              <div className="mobile-format-sheet-section">
                <div className="mobile-format-sheet-label">Align</div>
                <div className="mobile-format-sheet-row">
                  <button className={`mobile-typography-btn ${activeFormats.alignLeft ? 'active' : ''}`} onClick={onAlignLeft} aria-label="Align left" title="Align left">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>
                  </button>
                  <button className={`mobile-typography-btn ${activeFormats.alignCenter ? 'active' : ''}`} onClick={onAlignCenter} aria-label="Align center" title="Align center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="10" x2="6" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="18" y1="18" x2="6" y2="18"/></svg>
                  </button>
                  <button className={`mobile-typography-btn ${activeFormats.alignRight ? 'active' : ''}`} onClick={onAlignRight} aria-label="Align right" title="Align right">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" y1="10" x2="7" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="7" y2="18"/></svg>
                  </button>
                  <button className={`mobile-typography-btn ${activeFormats.justify ? 'active' : ''}`} onClick={onJustify} aria-label="Justify" title="Justify">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="21" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="21" y1="18" x2="3" y2="18"/></svg>
                  </button>
                </div>
              </div>
              <div className="mobile-format-sheet-section">
                <div className="mobile-format-sheet-label">Color</div>
                <div className="mobile-format-sheet-row">
                  <button className="mobile-typography-btn" onClick={onColor} aria-label="Text color" title="Text color">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16"/><path d="m6 16 6-12 6 12"/></svg>
                  </button>
                  <button className="mobile-typography-btn" onClick={onTextStyle} aria-label="Text style" title="Text style">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

MobileFormatSheet.displayName = 'MobileFormatSheet';

const MobileTemplateSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  templates: Array<{
    id: string;
    name: string;
    description: string;
    preview?: string;
    category: string;
    isPremium: boolean;
  }>;
  selectedId: string;
  onSelect: (id: string) => void;
  onApply: () => void;
}> = ({ open, onClose, templates, selectedId, onSelect, onApply }) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const filtered = useMemo(() => {
    let result = templates;
    if (categoryFilter !== 'All') {
      result = result.filter((t) => t.category === categoryFilter || t.category.toLowerCase() === categoryFilter.toLowerCase());
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
    }
    return result;
  }, [templates, search, categoryFilter]);

  return (
    <>
      <div
        className={`mobile-bottom-sheet-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={`mobile-bottom-sheet ${open ? 'open' : ''}`} role="dialog" aria-label="Templates">
        <div className="mobile-bottom-sheet-handle" />
        <div className="mobile-bottom-sheet-header">
          <span className="mobile-bottom-sheet-title">Templates</span>
          <button type="button" onClick={onClose} className="mobile-bottom-sheet-close" aria-label="Close templates">
            <X size={20} />
          </button>
        </div>
        <div className="mobile-bottom-sheet-body">
          <div className="widget-panel-search">
            <Search size={14} className="widget-search-icon" />
            <input
              type="text"
              placeholder="Search templates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="widget-search-input"
            />
          </div>
          <div className="template-filter-row" style={{ padding: '0 4px 8px' }}>
            {['All', 'Professional', 'Executive'].map((f) => (
              <button key={f} className={`template-filter-btn ${categoryFilter === f ? 'active' : ''}`} onClick={() => setCategoryFilter(f)}>{f}</button>
            ))}
          </div>
          <div className="mobile-template-list">
            {filtered.map((template) => (
              <div
                key={template.id}
                className={`mobile-template-card ${selectedId === template.id ? 'mobile-template-card--selected' : ''}`}
                onClick={() => onSelect(template.id)}
              >
                <div className="mobile-template-preview">
                  {template.preview ? (
                    <img src={template.preview} alt={template.name} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 12 }}>
                      No preview
                    </div>
                  )}
                </div>
                <div className="mobile-template-info">
                  <div className="mobile-template-name">{template.name}</div>
                  <div className="mobile-template-desc">{template.description}</div>
                  {template.isPremium && <div className="mobile-template-badge">Premium</div>}
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding: '8px 0 16px' }}>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', minHeight: 44 }} onClick={onApply} disabled={!selectedId}>
              Apply Template
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

MobileTemplateSheet.displayName = 'MobileTemplateSheet';

const MobileBlockControls: React.FC<{
  blockId: string;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddItem: () => void;
  showTableActions?: boolean;
  onAddTableRow?: () => void;
  onRemoveTableRow?: () => void;
  onAddTableColumn?: () => void;
  onRemoveTableColumn?: () => void;
  onTableAlignLeft?: () => void;
  onTableAlignCenter?: () => void;
  onTableAlignRight?: () => void;
  tableAlign?: string;
  onClose: () => void;
}> = ({ blockId, onDuplicate, onDelete, onMoveUp, onMoveDown, onAddItem, showTableActions, onAddTableRow, onRemoveTableRow, onAddTableColumn, onRemoveTableColumn, onTableAlignLeft, onTableAlignCenter, onTableAlignRight, tableAlign, onClose }) => {
  return (
    <div className="mobile-block-controls" role="toolbar" aria-label="Block controls">
      <button className="mobile-block-control-btn" onClick={onMoveUp} aria-label="Move up" title="Move Up">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
      </button>
      <button className="mobile-block-control-btn" onClick={onMoveDown} aria-label="Move down" title="Move Down">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <div className="mobile-block-controls-divider" />
      <button className="mobile-block-control-btn" onClick={onDuplicate} aria-label="Duplicate" title="Duplicate">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      </button>
      <button className="mobile-block-control-btn" onClick={onAddItem} aria-label="Add item" title="Add Item">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </button>
      <div className="mobile-block-controls-divider" />
      <button className="mobile-block-control-btn danger" onClick={onDelete} aria-label="Delete" title="Delete">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
      </button>
      <button className="mobile-block-control-btn" onClick={onClose} aria-label="Close controls" title="Close">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  );
};

MobileBlockControls.displayName = 'MobileBlockControls';

const MobilePreviewBar: React.FC<{
  resumeName: string;
  onBack: () => void;
  onExportPDF: () => void;
  onExportDOCX: () => void;
  onShare: () => void;
}> = ({ resumeName, onBack, onExportPDF, onExportDOCX, onShare }) => {
  return (
    <div className="mobile-preview-bar">
      <button className="mobile-preview-bar-btn" onClick={onBack} aria-label="Back to editor">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <span className="mobile-preview-bar-title">Resume Preview</span>
      <div className="mobile-preview-bar-actions">
        <button className="mobile-preview-bar-action" onClick={onShare}>
          <Share2 size={16} />
        </button>
        <button className="mobile-preview-bar-action" onClick={onExportPDF}>
          <Download size={16} />
          PDF
        </button>
      </div>
    </div>
  );
};

MobilePreviewBar.displayName = 'MobilePreviewBar';

const EditorInner: React.FC<EditorProps> = ({ drawerOpen, onToggleDrawer, page, onNavigate, sidebarCollapsed, onToggleSidebarCollapse }) => {
  const { resume, saveStatus, setTemplateId, undo, redo, canUndo, canRedo, replaceResume, createNewBlankResume, addBlockAfter, updateBlockStyle, updateBlock, deleteBlock, duplicateBlock, reorderBlocks, addItemToBlock } = useResume();
  const { isAuthenticated, user, deleteAccount } = useAuth();
  const [zoom, setZoom] = useState<number>(1);
  const [fontSize, setFontSize] = useState<string>('14');
  const [mobileFormatFormats, setMobileFormatFormats] = useState({ bold: false, italic: false, underline: false, alignLeft: true, alignCenter: false, alignRight: false, justify: false });
  const [mobileFormatFontFamily, setMobileFormatFontFamily] = useState('poppins');
  const [mobileFormatFontSize, setMobileFormatFontSize] = useState('14');
  const [mobileFormatReady, setMobileFormatReady] = useState(false);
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
  const [mobileWidgetsOpen, setMobileWidgetsOpen] = useState(false);
  const [mobileFormatOpen, setMobileFormatOpen] = useState(false);
  const [mobileTemplateOpen, setMobileTemplateOpen] = useState(false);
  const [mobileOverflowOpen, setMobileOverflowOpen] = useState(false);
  const [mobileBlockControls, setMobileBlockControls] = useState<{ blockId: string; visible: boolean }>({ blockId: '', visible: false });
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [cloudResumes, setCloudResumes] = useState<Array<{ id: string; title: string; templateId: string; updatedAt: string }>>([]);
  const cloudResumesRef = React.useRef(cloudResumes);
  const [cloudResumesVersion, setCloudResumesVersion] = useState(0);
  const [localResumeVersion, setLocalResumeVersion] = useState(0);

  React.useEffect(() => {
    cloudResumesRef.current = cloudResumes;
  }, [cloudResumes]);

  React.useEffect(() => {
    const handleStorageChange = () => {
      setLocalResumeVersion((v) => v + 1);
    };
    window.addEventListener('resume-storage-changed', handleStorageChange);
    return () => window.removeEventListener('resume-storage-changed', handleStorageChange);
  }, []);

  const refreshCloudResumes = React.useCallback(async (uid: string) => {
    try {
      const metas = await cloudResumeService.getCloudResumes(uid);
      setCloudResumes(metas.map((m) => ({ id: m.id, title: m.title, templateId: m.templateId, updatedAt: m.updatedAt })));
    } catch {
      setCloudResumes([]);
    }
  }, []);

  React.useEffect(() => {
    if (!isAuthenticated || !user) {
      setCloudResumes([]);
      return;
    }
    let cancelled = false;
    refreshCloudResumes(user.uid).then(() => {
      if (!cancelled) setCloudResumesVersion((v) => v + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.uid, refreshCloudResumes]);

  const localList = resumeStorage.getList();
  const resumeCount = useMemo(() => {
    const combined = [...cloudResumes, ...localList];
    const seen = new Set<string>();
    return combined.filter((r) => {
      if (seen.has(r.id)) return false;
      seen.add(r.id);
      return true;
    }).length;
  }, [cloudResumes, localList, localResumeVersion]);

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
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setZoom(1);
    } else {
      setZoom(Math.max(0.3, Math.min(2, scale)));
    }
  }, []);

  const handleMobileAddBlock = useCallback(() => {
    addBlockAfter('start', paragraphBlock('Click to edit...'));
  }, [addBlockAfter]);

  const handleMobileOpenWidgets = useCallback(() => {
    setMobileWidgetsOpen((prev) => !prev);
    setMobileFormatOpen(false);
    setMobileTemplateOpen(false);
    setMobileOverflowOpen(false);
  }, []);

  const handleMobileOpenFormat = useCallback(() => {
    setMobileFormatOpen((prev) => !prev);
    setMobileWidgetsOpen(false);
    setMobileTemplateOpen(false);
    setMobileOverflowOpen(false);
  }, []);

  const handleMobileOpenTemplate = useCallback(() => {
    onNavigate('templates');
  }, [onNavigate]);

  const handleMobileOpenOverflow = useCallback(() => {
    setMobileOverflowOpen((prev) => !prev);
    setMobileWidgetsOpen(false);
    setMobileFormatOpen(false);
    setMobileTemplateOpen(false);
  }, []);

  const handleMobileCloseWidgets = useCallback(() => {
    setMobileWidgetsOpen(false);
  }, []);

  const handleMobileCloseFormat = useCallback(() => {
    setMobileFormatOpen(false);
  }, []);

  const handleMobileCloseTemplate = useCallback(() => {
    setMobileTemplateOpen(false);
  }, []);

  const handleMobileCloseOverflow = useCallback(() => {
    setMobileOverflowOpen(false);
  }, []);

  const handleMobileFormatBold = useCallback(() => {
    applyTextStyle('fontWeight', '700');
  }, [applyTextStyle]);

  const handleMobileFormatItalic = useCallback(() => {
    applyTextStyle('fontStyle', 'italic');
  }, [applyTextStyle]);

  const handleMobileFormatUnderline = useCallback(() => {
    applyTextStyle('textDecoration', 'underline');
  }, [applyTextStyle]);

  const handleMobileFormatAlign = useCallback((align: string) => {
    applyBlockStyle('textAlign', align);
  }, [applyBlockStyle]);

  const handleMobileFormatColor = useCallback(() => {
    const color = prompt('Enter text color (hex or name):');
    if (color) {
      applyTextStyle('color', color);
    }
  }, [applyTextStyle]);

  const handleMobileFormatTextStyle = useCallback(() => {
    const choice = prompt('Enter style: heading1, heading2, heading3, subtitle, small, caption');
    if (!choice) return;
    const styles: Record<string, Record<string, string | number>> = {
      heading1: { fontSize: 24, fontWeight: '700', color: '#1a1a1a', marginTop: 18, marginBottom: 6 },
      heading2: { fontSize: 18, fontWeight: '700', color: '#1a1a1a', marginTop: 14, marginBottom: 4 },
      heading3: { fontSize: 14, fontWeight: '600', color: '#1a1a1a', marginTop: 10, marginBottom: 4 },
      subtitle: { fontSize: 13, fontWeight: '500', color: '#666666', lineHeight: 1.5 },
      small: { fontSize: 10, color: '#777777', lineHeight: 1.5 },
      caption: { fontSize: 9, color: '#999999', lineHeight: 1.4 },
    };
    const style = styles[choice];
    if (!style) return;
    const el = getActiveEditableElement();
    if (!el) return;
    Object.entries(style).forEach(([key, value]) => {
      applyBlockStyle(key, value as string | number);
    });
  }, [applyBlockStyle, getActiveEditableElement]);

  const handleMobileFormatFont = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const fontId = e.target.value;
    const blockId = getLastActiveBlockId();
    if (blockId) {
      updateBlockStyle(blockId, { fontFamily: fontId });
    }
  }, [updateBlockStyle, getLastActiveBlockId]);

  const handleMobileFormatSize = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const size = e.target.value;
    const blockId = getLastActiveBlockId();
    if (blockId) {
      updateBlockStyle(blockId, { fontSize: `${size}px` });
    }
  }, [updateBlockStyle, getLastActiveBlockId]);

  const syncMobileFormatState = useCallback(() => {
    const el = getActiveEditableElement();
    if (!el) {
      setMobileFormatReady(false);
      return;
    }
    setMobileFormatReady(true);
    const values = getComputedStyleValues(el as HTMLElement);
    setMobileFormatFormats({
      bold: values.fontWeight === '700' || values.fontWeight === 'bold',
      italic: values.fontStyle === 'italic',
      underline: values.textDecoration?.includes('underline') || false,
      alignLeft: values.textAlign === 'left' || !values.textAlign,
      alignCenter: values.textAlign === 'center',
      alignRight: values.textAlign === 'right',
      justify: values.textAlign === 'justify',
    });
    const cssFont = values.fontFamily || '';
    const familyId = extractFontFamilyFromCss(cssFont) || 'poppins';
    setMobileFormatFontFamily(familyId);
    const size = parseFloat(values.fontSize || '0');
    setMobileFormatFontSize(Number.isFinite(size) && size > 0 ? String(size) : '14');
  }, [getActiveEditableElement, getComputedStyleValues]);

  useEffect(() => {
    function onSelectionChange() {
      syncMobileFormatState();
    }
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, [syncMobileFormatState]);

  useEffect(() => {
    if (mobileFormatOpen) {
      syncMobileFormatState();
    }
  }, [mobileFormatOpen, syncMobileFormatState]);

  const handleMobileBlockControls = useCallback((blockId: string) => {
    setMobileBlockControls((prev) => ({
      blockId: prev.blockId === blockId ? '' : blockId,
      visible: prev.blockId === blockId ? false : true,
    }));
  }, []);

  const handleMobileCloseBlockControls = useCallback(() => {
    setMobileBlockControls({ blockId: '', visible: false });
  }, []);

  const handleMobileDuplicateBlock = useCallback(() => {
    if (mobileBlockControls.blockId) {
      duplicateBlock(mobileBlockControls.blockId);
    }
  }, [duplicateBlock, mobileBlockControls.blockId]);

  const handleMobileDeleteBlock = useCallback(() => {
    if (mobileBlockControls.blockId) {
      deleteBlock(mobileBlockControls.blockId);
      handleMobileCloseBlockControls();
    }
  }, [deleteBlock, mobileBlockControls.blockId, handleMobileCloseBlockControls]);

  const handleMobileMoveBlock = useCallback((direction: 'up' | 'down') => {
    const blockId = mobileBlockControls.blockId;
    if (!blockId) return;
    const index = resume.blocks.findIndex((b) => b.id === blockId);
    if (index === -1) return;
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= resume.blocks.length) return;
    reorderBlocks(index, newIndex);
  }, [mobileBlockControls.blockId, resume.blocks, reorderBlocks]);

  const handleMobileAddItem = useCallback(() => {
    if (mobileBlockControls.blockId) {
      addItemToBlock(mobileBlockControls.blockId, { id: generateId(), content: '' });
    }
  }, [addItemToBlock, mobileBlockControls.blockId]);

  useEffect(() => {
    if (preview) {
      fitZoom();
    }
  }, [preview, fitZoom]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        fitZoom();
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [fitZoom]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().includes('MAC');
      const modKey = isMac ? e.metaKey : e.ctrlKey;

      if (modKey && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }

      if (modKey && e.key.toLowerCase() === 'z' && e.shiftKey) {
        e.preventDefault();
        redo();
      }

      if (modKey && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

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

  const autoSelectedRef = React.useRef(false);

  useEffect(() => {
    if (autoSelectedRef.current) return;
    if (page !== 'editor') return;
    if (templateRegistry.length === 0) return;
    if (templateChosenRef.current) return;

    const isEmpty = !resume.personalInfo.fullName &&
      !resume.personalInfo.jobTitle &&
      !resume.summary &&
      resume.experience.length === 0 &&
      (!resume.blocks || resume.blocks.length === 0);

    if (!isEmpty) return;

    const firstTemplate = templateRegistry[0];
    const template = getTemplateById(firstTemplate.id);
    if (!template) return;

    const nextResume = template.createTemplate();
    nextResume.id = resume.id;
    nextResume.createdAt = resume.createdAt;
    nextResume.updatedAt = new Date().toISOString();

    replaceResume(nextResume);
    setTemplateChosen(true);
    templateChosenRef.current = true;
    setPendingTemplateId(firstTemplate.id);
    autoSelectedRef.current = true;
  }, [page, resume, replaceResume, templateRegistry]);

  const handleChooseTemplate = useCallback(() => {
    const selectedTemplateId = pendingTemplateId;

    if (!selectedTemplateId || templateRegistry.length === 0) return;

    const template = getTemplateById(selectedTemplateId);
    if (!template) {
      return;
    }

    const hasContent = Boolean(
      resume.personalInfo.fullName || resume.personalInfo.jobTitle || resume.summary ||
      resume.experience.length || resume.education.length || resume.skills.length ||
      resume.projects.length || resume.blocks.length,
    );
    const nextResume = hasContent
      ? { ...resume, templateId: selectedTemplateId, updatedAt: new Date().toISOString() }
      : { ...template.createTemplate(), id: resume.id, createdAt: resume.createdAt, updatedAt: new Date().toISOString() };

    replaceResume(nextResume);
    setPendingTemplateId(selectedTemplateId);
    setTemplateChosen(true);
    templateChosenRef.current = true;
  }, [pendingTemplateId, resume, replaceResume]);

  const handleEditResume = useCallback((resumeData: ResumeData) => {
    replaceResume(resumeData);
    onNavigate('editor');
  }, [onNavigate, replaceResume]);

  const isBlank = !templateChosen && !resume.personalInfo.fullName && !resume.summary && resume.experience.length === 0 && (!resume.blocks || resume.blocks.length === 0);

   if (page === 'dashboard') {
    return (
      <>
        <Header
          pageTitle="Dashboard"
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
           onOpenAuth={() => setAuthOpen(true)}
           onNavigate={onNavigate}
        />
        <div className="app-body">
           <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebarCollapse} activeItem="dashboard" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} onDeleteAccount={() => setDeleteAccountOpen(true)} resumeCount={resumeCount} templateCount={templateRegistry.length} />
          <div className={`app-content${sidebarCollapsed ? " app-content-sidebar-collapsed" : ""}`}>
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '10px' }}>
                <Dashboard
                  onCreateNew={handleCreateNew}
                  onImport={() => setImportOpen(true)}
                  onEditResume={handleEditResume}
                  onBrowseTemplates={() => {}}
                  onCreateCoverLetter={() => onNavigate('cover-letters')}
                  onCreateJob={() => onNavigate('job-tracker')}
                  onViewDownloads={() => onNavigate('downloads')}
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
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
           onOpenAuth={() => setAuthOpen(true)}
           onNavigate={onNavigate}
        />
        <div className="app-body">
           <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebarCollapse} activeItem="my-resumes" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} onDeleteAccount={() => setDeleteAccountOpen(true)} resumeCount={resumeCount} templateCount={templateRegistry.length} />
          <div className={`app-content${sidebarCollapsed ? " app-content-sidebar-collapsed" : ""}`}>
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <MyResumes onNavigate={onNavigate} cloudResumes={cloudResumes} onRefreshCloudResumes={() => refreshCloudResumes(user?.uid || '')} />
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
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
           onOpenAuth={() => setAuthOpen(true)}
           onNavigate={onNavigate}
        />
        <div className="app-body">
           <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebarCollapse} activeItem="my-downloads" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} onDeleteAccount={() => setDeleteAccountOpen(true)} />
          <div className={`app-content${sidebarCollapsed ? " app-content-sidebar-collapsed" : ""}`}>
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
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
           onOpenAuth={() => setAuthOpen(true)}
           onNavigate={onNavigate}
        />
        <div className="app-body">
           <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebarCollapse} activeItem="templates" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} onDeleteAccount={() => setDeleteAccountOpen(true)} />
          <div className={`app-content${sidebarCollapsed ? " app-content-sidebar-collapsed" : ""}`}>
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <Templates onNavigate={onNavigate} onUseTemplate={(template) => { handleEditResume(template.createTemplate()); }} />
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
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
           onOpenAuth={() => setAuthOpen(true)}
           onNavigate={onNavigate}
        />
        <div className="app-body">
           <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebarCollapse} activeItem="categories" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} onDeleteAccount={() => setDeleteAccountOpen(true)} />
          <div className={`app-content${sidebarCollapsed ? " app-content-sidebar-collapsed" : ""}`}>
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
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
           onOpenAuth={() => setAuthOpen(true)}
           onNavigate={onNavigate}
        />
        <div className="app-body">
           <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebarCollapse} activeItem="cover-letters" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} onDeleteAccount={() => setDeleteAccountOpen(true)} />
          <div className={`app-content${sidebarCollapsed ? " app-content-sidebar-collapsed" : ""}`}>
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
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
           onOpenAuth={() => setAuthOpen(true)}
           onNavigate={onNavigate}
        />
        <div className="app-body">
           <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebarCollapse} activeItem="job-tracker" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} onDeleteAccount={() => setDeleteAccountOpen(true)} />
          <div className={`app-content${sidebarCollapsed ? " app-content-sidebar-collapsed" : ""}`}>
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

  if (page === 'settings') {
    return (
      <>
        <Header
          pageTitle="Settings"
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
           onOpenAuth={() => setAuthOpen(true)}
           onNavigate={onNavigate}
        />
        <div className="app-body">
           <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebarCollapse} activeItem="settings" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} onDeleteAccount={() => setDeleteAccountOpen(true)} />
          <div className={`app-content${sidebarCollapsed ? " app-content-sidebar-collapsed" : ""}`}>
            <div className="main-content">
              <div className="canvas-area" style={{ padding: '24px' }}>
                <SettingsPage onNavigate={onNavigate} />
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
           onToggleMenu={onToggleDrawer}
           saveStatus={saveStatus}
           onOpenAuth={() => setAuthOpen(true)}
           onNavigate={onNavigate}
           onToggleOverflow={handleMobileOpenOverflow}
        />
      )}

      <div className="app-body">
        {!preview && (
           <Drawer open={drawerOpen} onClose={onToggleDrawer} onImportResume={() => setImportOpen(true)} collapsed={sidebarCollapsed} onToggleCollapse={onToggleSidebarCollapse} activeItem="editor" onNavigate={onNavigate} onOpenAuth={() => setAuthOpen(true)} onDeleteAccount={() => setDeleteAccountOpen(true)} />
        )}

        <CanvasDnDProvider>
        <div className={`app-content${sidebarCollapsed ? " app-content-sidebar-collapsed" : ""}`}>
          {!preview && (
            <WidgetPanel
              isMobileSheet={mobileWidgetsOpen}
              onMobileClose={handleMobileCloseWidgets}
            />
          )}
          <div className="editor-main">
            {!preview && (
              <Toolbar
                zoom={zoom}
                setZoom={setZoom}
                onUndo={undo}
                onRedo={redo}
                canUndo={canUndo}
                canRedo={canRedo}
                onFit={fitZoom}
                onExportPDF={exportPDF}
                onExportDOCX={exportDocx}
                onExportTXT={exportTXT}
                onExportHTML={exportHTML}
                exportStatus={exportStatus}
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
                      <button className="btn btn-outline" style={{ marginTop: '12px' }} onClick={() => {
                        createNewBlankResume();
                        onNavigate('editor');
                      }}>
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
                             <ResumePaginator resume={resume} />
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
         </CanvasDnDProvider>
       </div>

      {!preview && page === 'editor' && (
        <>
           <MobileBottomBar
             onOpenTemplates={handleMobileOpenTemplate}
             onOpenWidgets={handleMobileOpenWidgets}
             onOpenFormat={handleMobileOpenFormat}
             onOpenMore={handleMobileOpenOverflow}
           />
           <MobileOverflowMenu
             open={mobileOverflowOpen}
             onClose={handleMobileCloseOverflow}
             onSave={() => replaceResume(resume)}
             onPreview={togglePreview}
             onExportPDF={exportPDF}
             onExportDOCX={exportDocx}
             onExportTXT={exportTXT}
             onExportHTML={exportHTML}
              onSettings={() => onNavigate('settings')}
             onExit={() => onNavigate('dashboard')}
             exportStatus={exportStatus}
           />
            <MobileFormatSheet
              open={mobileFormatOpen}
              onClose={handleMobileCloseFormat}
              fontFamily={mobileFormatFontFamily}
              fontSize={mobileFormatFontSize}
              activeFormats={mobileFormatFormats}
              ready={mobileFormatReady}
              onFontChange={handleMobileFormatFont}
              onSizeChange={handleMobileFormatSize}
              onBold={handleMobileFormatBold}
              onItalic={handleMobileFormatItalic}
              onUnderline={handleMobileFormatUnderline}
              onAlignLeft={() => handleMobileFormatAlign('left')}
              onAlignCenter={() => handleMobileFormatAlign('center')}
              onAlignRight={() => handleMobileFormatAlign('right')}
              onJustify={() => handleMobileFormatAlign('justify')}
              onColor={handleMobileFormatColor}
              onTextStyle={handleMobileFormatTextStyle}
            />
           {mobileBlockControls.visible && (
             <MobileBlockControls
               blockId={mobileBlockControls.blockId}
               onDuplicate={handleMobileDuplicateBlock}
               onDelete={handleMobileDeleteBlock}
               onMoveUp={() => handleMobileMoveBlock('up')}
               onMoveDown={() => handleMobileMoveBlock('down')}
               onAddItem={handleMobileAddItem}
               onClose={handleMobileCloseBlockControls}
             />
           )}
        </>
      )}

      {preview && (
        <>
          <MobilePreviewBar
            resumeName={resume?.personalInfo?.fullName || 'Resume'}
            onBack={togglePreview}
            onExportPDF={exportPDF}
            onExportDOCX={exportDocx}
            onShare={() => {}}
          />
          <button className="preview-exit-btn" onClick={togglePreview} title="Exit preview" style={{ display: 'none' }}>
            Exit Preview
          </button>
        </>
      )}

      <AuthModal isOpen={authOpen} onClose={() => { setAuthOpen(false); setAuthLoginPrompt(undefined); }} loginPrompt={authLoginPrompt} />
      <ImportModal isOpen={importOpen} onClose={() => setImportOpen(false)} onImported={handleImported} />
      <DeleteAccountDialog open={deleteAccountOpen} onClose={() => setDeleteAccountOpen(false)} />

      {importResult && (
        <ImportReview result={importResult} onConfirm={handleConfirmImport} onCancel={handleCancelImport} />
      )}

      {exportStatus.error && (
        <div className="export-error-overlay">
          <div className="export-error-modal">
            <h3 className="export-error-title">Export Failed</h3>
            <p className="export-error-message">{exportStatus.error}</p>
            <button className="btn btn-auth-primary" onClick={() => setExportStatus({ loading: false, error: null })}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

const ResumePaginator: React.FC<{ resume: ResumeData }> = ({ resume }) => {
  const { pages, pageBreakIndices } = useMemo(() => paginateResumeBlocks(resume.blocks || []), [resume.blocks]);

  if (pages.length <= 1) {
    return <TemplateRenderer templateId={resume.templateId} resume={resume} />;
  }

  return (
    <div className="resume-paginated-document">
      {pages.map((pageBlocks, index) => (
        <div key={index} className="resume-paginated-page">
          <div className="resume-a4">
            <TemplateRenderer templateId={resume.templateId} resume={{ ...resume, blocks: pageBlocks }} />
          </div>
          {index < pages.length - 1 && (
            <div className="resume-page-break">
              <div className="resume-page-break-line" />
              <div className="resume-page-break-label">
                Page {index + 1} ends · Page {index + 2} begins
              </div>
              <div className="resume-page-break-line" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

const App: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth > 768;
    }
    return true;
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [page, setPage] = useState<AppPage>('dashboard');

  const onToggleSidebarCollapse = () => setSidebarCollapsed((s) => !s);

  useEffect(() => {
    if (page === 'editor') {
      setSidebarCollapsed(true);
    }
  }, [page]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 768) {
        setDrawerOpen(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <AuthProvider>
      <div className={`app-layout ${drawerOpen ? 'app-layout-sidebar-open' : ''}`}>
        <ResumeProvider>
          <EditorInner drawerOpen={drawerOpen} onToggleDrawer={() => setDrawerOpen((s) => !s)} page={page} onNavigate={setPage} sidebarCollapsed={sidebarCollapsed} onToggleSidebarCollapse={onToggleSidebarCollapse} />
          <GlobalToast />
        </ResumeProvider>
      </div>
    </AuthProvider>
  );
};

const GlobalToast: React.FC = () => {
  const { toastMessage } = useResume();
  if (!toastMessage) return null;
  return <div className="global-toast">{toastMessage}</div>;
};

export default App;
