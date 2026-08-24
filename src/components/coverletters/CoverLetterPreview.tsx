import React from 'react';
import { CoverLetter } from '../../types';

interface Props {
  coverLetter: CoverLetter;
}

const CoverLetterPreview: React.FC<Props> = ({ coverLetter }) => {
  return (
    <div className="cover-letter-preview-document">
      <div className="cover-letter-preview-sender">
        <div className="cover-letter-preview-name">{coverLetter.senderName}</div>
        <div className="cover-letter-preview-contact">
          {coverLetter.senderEmail} {coverLetter.senderEmail && coverLetter.senderPhone ? '•' : ''} {coverLetter.senderPhone}
        </div>
      </div>

      <div className="cover-letter-preview-date">
        {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
      </div>

      <div className="cover-letter-preview-recipient">
        <div>{coverLetter.recipientName}</div>
        <div>{coverLetter.companyName}</div>
        <div>{coverLetter.jobTitle}</div>
      </div>

      <div className="cover-letter-preview-subject">
        Subject: Application for {coverLetter.jobTitle || 'Position'}
      </div>

      <div className="cover-letter-preview-salutation">
        Dear {coverLetter.recipientName || 'Hiring Manager'},
      </div>

      <div className="cover-letter-preview-section">
        <div className="cover-letter-preview-section-title">Opening</div>
        <div className="cover-letter-preview-section-body">{coverLetter.opening || 'Your opening paragraph will appear here.'}</div>
      </div>

      <div className="cover-letter-preview-section">
        <div className="cover-letter-preview-section-title">Body</div>
        <div className="cover-letter-preview-section-body">{coverLetter.body || 'Your body paragraphs will appear here.'}</div>
      </div>

      <div className="cover-letter-preview-section">
        <div className="cover-letter-preview-section-title">Closing</div>
        <div className="cover-letter-preview-section-body">{coverLetter.closing || 'Your closing paragraph will appear here.'}</div>
      </div>

      <div className="cover-letter-preview-sign-off">
        <div>Sincerely,</div>
        <div>{coverLetter.senderName}</div>
      </div>
    </div>
  );
};

export default CoverLetterPreview;
