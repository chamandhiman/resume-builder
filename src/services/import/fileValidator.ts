const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const ALLOWED_MIME_TYPES: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'text/plain': 'TXT',
};

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  fileType?: 'pdf' | 'docx' | 'txt';
}

export function validateResumeFile(file: File): FileValidationResult {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  const extension = '.' + file.name.split('.').pop()?.toLowerCase();

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return {
      valid: false,
      error: 'Please upload a PDF or DOCX resume.',
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: 'File size exceeds the 10MB limit.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The uploaded file is empty.',
    };
  }

  const mime = file.type || '';
  if (extension === '.pdf' && mime !== 'application/pdf' && mime !== '') {
    // Some browsers may not set MIME for PDFs, allow if extension matches
  } else if (extension === '.docx' && mime !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' && mime !== '') {
    // Same for DOCX
  }

  let fileType: 'pdf' | 'docx' | 'txt' = 'pdf';
  if (extension === '.docx') fileType = 'docx';
  if (extension === '.txt') fileType = 'txt';

  return { valid: true, fileType };
}
