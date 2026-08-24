import React from 'react';

export type JobStatus = 'saved' | 'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'withdrawn';

interface Props {
  status: 'all' | JobStatus;
  onStatusChange: (status: 'all' | JobStatus) => void;
  employmentType: string;
  onEmploymentTypeChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
}

const JobFilters: React.FC<Props> = ({ status, onStatusChange, employmentType, onEmploymentTypeChange, sort, onSortChange }) => {
  return (
    <div className="resume-filters">
      <select value={status} onChange={(e) => onStatusChange(e.target.value as 'all' | JobStatus)} aria-label="Filter by status">
        <option value="all">All Status</option>
        <option value="saved">Saved</option>
        <option value="applied">Applied</option>
        <option value="screening">Screening</option>
        <option value="interview">Interview</option>
        <option value="offer">Offer</option>
        <option value="rejected">Rejected</option>
        <option value="withdrawn">Withdrawn</option>
      </select>
      <select value={employmentType} onChange={(e) => onEmploymentTypeChange(e.target.value)} aria-label="Filter by employment type">
        <option value="all">All Employment Types</option>
        <option value="Full-time">Full-time</option>
        <option value="Part-time">Part-time</option>
        <option value="Contract">Contract</option>
        <option value="Internship">Internship</option>
        <option value="Freelance">Freelance</option>
      </select>
      <select value={sort} onChange={(e) => onSortChange(e.target.value)} aria-label="Sort jobs">
        <option value="newest">Newest First</option>
        <option value="oldest">Oldest First</option>
        <option value="name-asc">Company A-Z</option>
        <option value="follow-up">Follow-up Soonest</option>
      </select>
    </div>
  );
};

export default JobFilters;
