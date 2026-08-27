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
  let removed = 0;
  editorOnly.forEach((el) => {
    el.remove();
    removed++;
  });

  const addButtons = exportRoot.querySelectorAll('button');
  let addButtonCount = 0;
  addButtons.forEach((btn) => {
    const text = (btn.textContent || '').trim();
    if (text.startsWith('+ Add') || text.startsWith('Add ')) {
      btn.remove();
      addButtonCount++;
    }
  });

  const checkboxes = exportRoot.querySelectorAll('input[type="checkbox"]');
  let checkboxCount = 0;
  checkboxes.forEach((el) => {
    el.remove();
    checkboxCount++;
  });

  const toolbarButtons = exportRoot.querySelectorAll('[title="Delete"], [title="Duplicate"], [title="Move"], [title="Add"]');
  let toolbarCount = 0;
  toolbarButtons.forEach((el) => {
    el.remove();
    toolbarCount++;
  });
}

async function captureCleanResume(resume: ResumeData, targetElement: HTMLElement): Promise<HTMLCanvasElement> {
  const { default: html2canvas } = await import('html2canvas');

  const container = document.createElement('div');
  container.style.cssText = 'position:fixed;left:0;top:0;width:794px;background:#ffffff;z-index:-1;opacity:0;pointer-events:none;';
  container.className = 'resume-export-mode';
  document.body.appendChild(container);

  const style = document.createElement('style');
  style.textContent = '.editor-only{display:none !important;}';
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

    const remainingEditorOnly = resumeEl.querySelectorAll('.editor-only').length;
    const remainingAddButtons = Array.from(resumeEl.querySelectorAll('button')).filter((btn) => {
      const text = (btn.textContent || '').trim();
      return text.startsWith('+ Add') || text.startsWith('Add ');
    }).length;
    const remainingCheckboxes = resumeEl.querySelectorAll('input[type="checkbox"]').length;

    if (remainingEditorOnly > 0 || remainingAddButtons > 0 || remainingCheckboxes > 0) {
      // Editor controls remain in export DOM; html2canvas may capture them.
    }

    return await html2canvas(resumeEl, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
    });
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

  const canvas = await captureCleanResume(resume, _resumeElement);

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = A4_WIDTH_MM - PAGE_PADDING_MM * 2;
  const pageHeight = A4_HEIGHT_MM - PAGE_PADDING_MM * 2;
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * pageWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = PAGE_PADDING_MM;

  pdf.addImage(imgData, 'PNG', PAGE_PADDING_MM, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft >= 0) {
    pdf.addPage();
    position = PAGE_PADDING_MM - (imgHeight - heightLeft);
    pdf.addImage(imgData, 'PNG', PAGE_PADDING_MM, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(`${fileName}.pdf`);
}
