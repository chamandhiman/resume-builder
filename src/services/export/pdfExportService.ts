import { createElement } from 'react';
import { ResumeData } from '../../types';
import { loadFonts } from '../../services/fontRegistry';
import { createRoot } from 'react-dom/client';
import TemplateRenderer from '../../components/templates/TemplateRenderer';
import { ResumeProvider } from '../../context/ResumeProvider';
import { AuthProvider } from '../../context/AuthProvider';
import { ExportModeProvider } from '../../context/ExportModeContext';
import { resumeStorage } from '../../services/resumeStorage';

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

function getExportPageHeightPx(): number {
  const contentWidthMm = A4_WIDTH_MM - PAGE_PADDING_MM * 2;
  const contentHeightMm = A4_HEIGHT_MM - PAGE_PADDING_MM * 2;
  const canvasContentWidthPx = EXPORT_WIDTH_PX * EXPORT_SCALE;
  return Math.round((contentHeightMm * canvasContentWidthPx) / contentWidthMm);
}

function splitCanvasIntoPages(canvas: HTMLCanvasElement, blocks: BlockBounds[]): HTMLCanvasElement[] {
  const pageHeightPx = getExportPageHeightPx();
  const totalHeight = canvas.height;
  const pages: HTMLCanvasElement[] = [];
  let currentTop = 0;

  while (currentTop < totalHeight) {
    let pageBottom = Math.min(currentTop + pageHeightPx, totalHeight);

    const straddlers = blocks.filter((b) => b.top < pageBottom && b.bottom > pageBottom);
    if (straddlers.length > 0) {
      const maxBottom = Math.max(...straddlers.map((b) => b.bottom));
      if (maxBottom < totalHeight) {
        pageBottom = maxBottom;
      }
    }

    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = canvas.width;
    pageCanvas.height = Math.max(1, pageBottom - currentTop);
    const ctx = pageCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(canvas, 0, currentTop, canvas.width, pageBottom - currentTop, 0, 0, canvas.width, pageBottom - currentTop);
    }
    pages.push(pageCanvas);
    currentTop = pageBottom;
  }

  return pages;
}

async function captureCleanResume(resume: ResumeData): Promise<{ canvas: HTMLCanvasElement; blocks: BlockBounds[] }> {
  const { default: html2canvas } = await import('html2canvas');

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
          createElement(ExportModeProvider, { value: true, children: createElement(TemplateRenderer, { templateId: resume.templateId, resume: resume }) })
        )
      )
    );

    await document.fonts.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))));

    const resumeEl = container.firstElementChild as HTMLElement | null;
    if (!resumeEl) throw new Error('Resume element required for PDF export.');

    removeEditorControls(resumeEl);

    const blockBounds = measureBlockBounds(resumeEl);

    const canvas = await html2canvas(resumeEl, {
      scale: EXPORT_SCALE,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: EXPORT_WIDTH_PX,
      windowWidth: EXPORT_WIDTH_PX,
    });

    return { canvas, blocks: blockBounds };
  } finally {
    unmount();
    try {
      if (previousResume !== null) {
        localStorage.setItem('loveable_resume_data', previousResume);
      }
    } catch {}
  }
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

  const { canvas, blocks } = await captureCleanResume(resume);

  const pageCanvases = splitCanvasIntoPages(canvas, blocks);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = A4_WIDTH_MM - PAGE_PADDING_MM * 2;
  const pageHeightMm = A4_HEIGHT_MM - PAGE_PADDING_MM * 2;
  const imgWidth = pageWidth;

  for (let i = 0; i < pageCanvases.length; i++) {
    const pageCanvas = pageCanvases[i];
    const pageImgData = pageCanvas.toDataURL('image/png');
    const pageImgHeight = (pageCanvas.height * pageWidth) / canvas.width;

    if (i === 0) {
      pdf.addImage(pageImgData, 'PNG', PAGE_PADDING_MM, PAGE_PADDING_MM, imgWidth, pageImgHeight);
    } else {
      pdf.addPage();
      pdf.addImage(pageImgData, 'PNG', PAGE_PADDING_MM, PAGE_PADDING_MM, imgWidth, pageImgHeight);
    }
  }

  pdf.save(`${fileName}.pdf`);
}
