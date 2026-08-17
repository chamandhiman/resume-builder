import React from 'react';
import './resume.css';

interface ResumePageProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const ResumePage: React.FC<ResumePageProps> = ({ children, className = '', style }) => {
  return (
    <div className={`resume-stage`}>
      <div className={`resume-canvas-wrapper`}>
        <article className={`resume-a4 resume-page ${className}`} style={style} role="document" aria-label="Resume page">
          {children}
        </article>
      </div>
    </div>
  );
};

export default ResumePage;
