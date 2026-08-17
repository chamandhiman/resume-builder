export interface ExtractedResume {
  text: string;
  pages?: {
    pageNumber: number;
    text: string;
  }[];
  sourceType: 'pdf' | 'docx' | 'txt';
  fileName: string;
}

export interface ImportWarning {
  field: string;
  message: string;
}

export interface ResumeImportResult {
  resume: import('../../types').ResumeData;
  warnings: ImportWarning[];
  source: 'pdf' | 'docx' | 'txt';
}
