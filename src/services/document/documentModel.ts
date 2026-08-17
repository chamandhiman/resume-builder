export interface ResumePage {
  pageNumber: number;
}

export interface ResumeDocument {
  resume: import('../../types').ResumeData;
  pages: ResumePage[];
}

export function createResumeDocument(resume: import('../../types').ResumeData): ResumeDocument {
  return {
    resume,
    pages: [{ pageNumber: 1 }],
  };
}
