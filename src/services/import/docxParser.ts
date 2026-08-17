import { ExtractedResume } from './types';

export async function parseDocxFile(file: File): Promise<ExtractedResume> {
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });

  const text = result.value.trim();

  if (!text) {
    throw new Error('EMPTY_DOCX');
  }

  return {
    text,
    sourceType: 'docx',
    fileName: file.name,
  };
}
