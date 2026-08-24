import React from 'react';
import { CoverLetter } from '../../types';
import CoverLetterCard from './CoverLetterCard';

interface Props {
  coverLetters: CoverLetter[];
  onEdit: (coverLetter: CoverLetter) => void;
  onDuplicate: (coverLetter: CoverLetter) => void;
  onDelete: (id: string) => void;
  onDownload: (coverLetter: CoverLetter) => void;
}

const CoverLetterGrid: React.FC<Props> = ({ coverLetters, onEdit, onDuplicate, onDelete, onDownload }) => {
  return (
    <div className="resume-grid">
      {coverLetters.map((coverLetter) => (
        <CoverLetterCard
          key={coverLetter.id}
          coverLetter={coverLetter}
          onEdit={onEdit}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
          onDownload={onDownload}
        />
      ))}
    </div>
  );
};

export default CoverLetterGrid;
