import { ExtractedResume } from './types';

export async function parsePdfFile(file: File): Promise<ExtractedResume> {
  const pdfjsLib = await import('pdfjs-dist');
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pages: { pageNumber: number; text: string }[] = [];
  const texts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item: any) => item.str).join(' ').trim();
    if (pageText) {
      pages.push({ pageNumber: i, text: pageText });
      texts.push(pageText);
    }
  }

  const fullText = texts.join('\n\n');

  if (!fullText.trim()) {
    throw new Error('EMPTY_PDF');
  }

  return {
    text: fullText,
    pages,
    sourceType: 'pdf',
    fileName: file.name,
  };
}
