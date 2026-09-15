import { createElement } from 'react';
import { ResumeData, ResumeBlock } from '../../types';
import { loadFonts } from '../../services/fontRegistry';
import { createRoot } from 'react-dom/client';
import TemplateRenderer from '../../components/templates/TemplateRenderer';
import { ResumeProvider } from '../../context/ResumeProvider';
import { AuthProvider } from '../../context/AuthProvider';
import { ExportModeProvider } from '../../context/ExportModeContext';
import { resumeStorage } from '../../services/resumeStorage';
import { paginateResumeBlocks } from '../../utils/resumePagination';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PAGE_PADDING_MM = 10;
const EXPORT_WIDTH_PX = 794;
const EXPORT_SCALE = 2;

function extractFontFamilies(resume: ResumeData): string[] {
  const families = new Set<string>();
  const addStyle = (style: Record<string, unknown> | undefined) => {
    if (!style) return;
    const family = style.fontFamily;
    if (typeof family === 'string' && family.trim()) {
      families.add(family.trim());
    }
  };

  resume.blocks?.forEach((block) => {
    addStyle(block.style);
    if (Array.isArray(block.content)) {
      (block.content as unknown[]).forEach((item) => {
        if (item && typeof item === 'object') addStyle(item as Record<string, unknown>);
      });
    }
  });

  return Array.from(families);
}

function measureBlockBounds(resumeEl: HTMLElement): BlockBounds[] {
  const blockElements = resumeEl.querySelectorAll('[data-block-id]');
  const bounds: BlockBounds[] = [];
  const elRect = resumeEl.getBoundingClientRect();
  
  blockElements.forEach((el) => {
    const rect = (el as HTMLElement).getBoundingClientRect();
    const blockId = el.getAttribute('data-block-id');
    if (!blockId) return;
    bounds.push({
      blockId,
      top: (rect.top - elRect.top) * EXPORT_SCALE,
      bottom: (rect.bottom - elRect.top) * EXPORT_SCALE,
    });
  });
  
  return bounds;
}

function removeEditorControls(exportRoot: HTMLElement) {
  const editorOnly = exportRoot.querySelectorAll('.editor-only');
  editorOnly.forEach((el) => el.remove());

  const addButtons = exportRoot.querySelectorAll('button');
  addButtons.forEach((btn) => {
    const text = (btn.textContent || '').trim();
    if (text.startsWith('+ Add') || text.startsWith('Add ')) {
      btn.remove();
    }
  });

  const checkboxes = exportRoot.querySelectorAll('input[type="checkbox"]');
  checkboxes.forEach((el) => el.remove());

  const toolbarButtons = exportRoot.querySelectorAll('[title="Delete"], [title="Duplicate"], [title="Move"], [title="Add"]');
  toolbarButtons.forEach((el) => el.remove());
}

interface BlockBounds {
  blockId: string;
  top: number;
  bottom: number;
}

interface PageCanvas {
  canvas: HTMLCanvasElement;
  pageIndex: number;
  top: number;
  bottom: number;
}

async function captureCleanResume(resume: ResumeData): Promise<{ pages: PageCanvas[]; blocks: BlockBounds[] }> {
  const { default: html2canvas } = await import('html2canvas');

  const { pages } = paginateResumeBlocks(resume.blocks || []);

  const pageCanvases: PageCanvas[] = [];
  const allBlockBounds: BlockBounds[] = [];
  let globalTop = 0;

  for (let pageIndex = 0; pageIndex < pages.length; pageIndex++) {
    const pageBlocks = pages[pageIndex];
    const pageResume = { ...resume, blocks: pageBlocks };

    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;left:0;top:0;width:794px;padding:38px;background:#ffffff;z-index:-1;opacity:0;pointer-events:none;box-sizing:border-box;';
    container.className = 'resume-export-mode';
    document.body.appendChild(container);

    const style = document.createElement('style');
    style.textContent = `
      .editor-only{display:none !important;}
      [data-block-id] { break-inside: avoid; page-break-inside: avoid; }
    `;
    container.appendChild(style);

    const root = createRoot(container);
    const unmount = () => {
      try {
        root.unmount();
      } catch {}
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
    };

    let previousResume: string | null = null;
    try {
      previousResume = localStorage.getItem('loveable_resume_data');
      resumeStorage.save(resume);
    } catch {}

    try {
      root.render(
        createElement(
          AuthProvider,
          null,
          createElement(
            ResumeProvider,
            null,
            createElement(ExportModeProvider, { value: true, children: createElement(TemplateRenderer, { templateId: resume.templateId, resume: pageResume }) })
          )
        )
      );

      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));

      const resumeEl = container.firstElementChild as HTMLElement | null;
      if (!resumeEl) throw new Error('Resume element required for PDF export.');

      removeEditorControls(resumeEl);

      const blockBounds = measureBlockBounds(resumeEl);
      allBlockBounds.push(
        ...blockBounds.map((b) => ({
          blockId: b.blockId,
          top: globalTop + b.top,
          bottom: globalTop + b.bottom,
        }))
      );

      const canvas = await html2canvas(resumeEl, {
        scale: EXPORT_SCALE,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: EXPORT_WIDTH_PX,
        windowWidth: EXPORT_WIDTH_PX,
      });

      pageCanvases.push({
        canvas,
        pageIndex,
        top: globalTop,
        bottom: globalTop + canvas.height,
      });

      globalTop += canvas.height;
    } finally {
      unmount();
      try {
        if (previousResume !== null) {
          localStorage.setItem('loveable_resume_data', previousResume);
        }
      } catch {}
    }
  }

  return { pages: pageCanvases, blocks: allBlockBounds };
}

export async function exportPDF(resume: ResumeData, _resumeElement: HTMLElement, fileName: string): Promise<void> {
  const { default: jsPDF } = await import('jspdf');

  const fontFamilies = extractFontFamilies(resume);
  if (fontFamilies.length > 0) {
    try {
      await loadFonts(fontFamilies);
    } catch {}
  }

  await document.fonts.ready;

  const { pages } = await captureCleanResume(resume);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = A4_WIDTH_MM - PAGE_PADDING_MM * 2;
  const pageHeightMm = A4_HEIGHT_MM - PAGE_PADDING_MM * 2;
  const imgWidth = pageWidth;

  for (let i = 0; i < pages.length; i++) {
    const { canvas: pageCanvas } = pages[i];
    const pageImgData = pageCanvas.toDataURL('image/png');
    const pageImgHeight = (pageCanvas.height * pageWidth) / pageCanvas.width;

    if (i === 0) {
      pdf.addImage(pageImgData, 'PNG', PAGE_PADDING_MM, PAGE_PADDING_MM, imgWidth, pageImgHeight);
    } else {
      pdf.addPage();
      pdf.addImage(pageImgData, 'PNG', PAGE_PADDING_MM, PAGE_PADDING_MM, imgWidth, pageImgHeight);
    }
  }

  pdf.save(`${fileName}.pdf`);
}
