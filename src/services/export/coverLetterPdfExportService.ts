import { CoverLetter } from '../../types';
import { sanitizeFileName } from './fileName';
import { loadFonts } from '../../services/fontRegistry';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PAGE_PADDING_MM = 10;

function extractFontFamiliesFromCoverLetter(_coverLetter: CoverLetter): string[] {
  return [];
}

export async function exportCoverLetterPDF(coverLetter: CoverLetter, coverLetterElement: HTMLElement, fileName: string): Promise<void> {
  const { default: html2canvas } = await import('html2canvas');
  const { default: jsPDF } = await import('jspdf');

  const fontFamilies = extractFontFamiliesFromCoverLetter(coverLetter);
  if (fontFamilies.length > 0) {
    try {
      await loadFonts(fontFamilies);
    } catch {}
  }

  await document.fonts.ready;

  const canvas = await html2canvas(coverLetterElement, {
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

  pdf.save(`${sanitizeFileName(fileName || coverLetter.title)}.pdf`);
}
