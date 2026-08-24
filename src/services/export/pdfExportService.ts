import { ResumeData } from '../../types';
import { loadFonts } from '../../services/fontRegistry';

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

export async function exportPDF(resume: ResumeData, resumeElement: HTMLElement, fileName: string): Promise<void> {
  const { default: html2canvas } = await import('html2canvas');
  const { default: jsPDF } = await import('jspdf');

  const fontFamilies = extractFontFamilies(resume);
  if (fontFamilies.length > 0) {
    try {
      await loadFonts(fontFamilies);
    } catch {}
  }

  await document.fonts.ready;

  const canvas = await html2canvas(resumeElement, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
  });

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
