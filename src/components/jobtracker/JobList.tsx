import React from 'react';
import { JobApplication } from '../../types';
import JobCard from './JobCard';

interface Props {
  jobs: JobApplication[];
  onOpen: (job: JobApplication) => void;
  onEdit: (job: JobApplication) => void;
  onDuplicate: (job: JobApplication) => void;
  onDelete: (id: string) => void;
}

const JobList: React.FC<Props> = ({ jobs, onOpen, onEdit, onDuplicate, onDelete }) => {
  return (
    <div className="job-list">
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onOpen={onOpen}
          onEdit={onEdit}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default JobList;
