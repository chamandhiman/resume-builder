import React from 'react';
import TemplateRenderer from '../templates/TemplateRenderer';

interface ResumePageProps {
  resume: import('../../types').ResumeData;
  pageIndex: number;
  totalPages: number;
  showPageBreak?: boolean;
}

const ResumePage: React.FC<ResumePageProps> = ({ resume, pageIndex, totalPages, showPageBreak = true }) => {
  return (
    <div className="resume-page-wrapper">
      <div className="resume-a4">
        <TemplateRenderer templateId={resume.templateId} resume={resume} />
      </div>
      {showPageBreak && pageIndex < totalPages - 1 && (
        <div className="resume-page-break">
          <div className="resume-page-break-line" />
          <div className="resume-page-break-label">
            Page {pageIndex + 1} ends · Page {pageIndex + 2} begins
          </div>
          <div className="resume-page-break-line" />
        </div>
      )}
    </div>
  );
};

export default ResumePage;
