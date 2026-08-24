import React from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

const ResumeSearch: React.FC<Props> = ({ value, onChange }) => {
  return (
    <div className="resume-search">
      <input
        type="text"
        placeholder="Search resumes..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search resumes"
      />
    </div>
  );
};

export default ResumeSearch;
