import React from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

const CoverLetterSearch: React.FC<Props> = ({ value, onChange }) => {
  return (
    <div className="resume-search">
      <input
        type="text"
        placeholder="Search cover letters..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search cover letters"
      />
    </div>
  );
};

export default CoverLetterSearch;
