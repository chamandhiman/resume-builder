import React from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

const JobSearch: React.FC<Props> = ({ value, onChange }) => {
  return (
    <div className="resume-search">
      <input
        type="text"
        placeholder="Search jobs..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search jobs"
      />
    </div>
  );
};

export default JobSearch;
