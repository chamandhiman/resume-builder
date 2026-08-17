import { ExtractedResume, ResumeImportResult } from './types';
import { validateResumeFile, FileValidationResult } from './fileValidator';
import { parsePdfFile } from './pdfParser';
import { parseDocxFile } from './docxParser';
import { parseResumeText } from './resumeParser';

export async function importResume(file: File): Promise<ResumeImportResult> {
  const validation = validateResumeFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  if (!validation.fileType) {
    throw new Error('Unable to determine file type.');
  }

  let extracted: ExtractedResume;

  try {
    if (validation.fileType === 'pdf') {
      extracted = await parsePdfFile(file);
    } else if (validation.fileType === 'docx') {
      extracted = await parseDocxFile(file);
    } else {
      const text = await file.text();
      extracted = {
        text,
        sourceType: 'txt',
        fileName: file.name,
      };
    }
  } catch (err) {
    if (err instanceof Error && err.message === 'EMPTY_PDF') {
      throw new Error('We couldn\'t detect selectable text in this PDF. This version of Resume Builder currently supports text-based PDFs.');
    }
    if (err instanceof Error && err.message === 'EMPTY_DOCX') {
      throw new Error('The uploaded DOCX file appears to be empty.');
    }
    throw new Error('We couldn\'t extract readable text from this file.');
  }

  const { resume, warnings } = parseResumeText(extracted.text);

  return {
    resume,
    warnings,
    source: validation.fileType,
  };
}
