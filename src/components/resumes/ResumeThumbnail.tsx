import React from 'react';

interface Props {
  templateId: string;
  accentColor?: string;
}

const ResumeThumbnail: React.FC<Props> = ({ templateId, accentColor }) => {
  const color = accentColor || '#DFFF00';
  return (
    <div className="resume-thumbnail" style={{ borderTop: `3px solid ${color}` }}>
      <div className="resume-thumbnail-header">
        <div className="resume-thumbnail-line resume-thumbnail-line-title" />
        <div className="resume-thumbnail-line resume-thumbnail-line-subtitle" />
      </div>
      <div className="resume-thumbnail-body">
        <div className="resume-thumbnail-side">
          <div className="resume-thumbnail-line" />
          <div className="resume-thumbnail-line" />
          <div className="resume-thumbnail-line" />
        </div>
        <div className="resume-thumbnail-main">
          <div className="resume-thumbnail-line" />
          <div className="resume-thumbnail-line" />
          <div className="resume-thumbnail-line resume-thumbnail-line-short" />
        </div>
      </div>
    </div>
  );
};

export default ResumeThumbnail;
