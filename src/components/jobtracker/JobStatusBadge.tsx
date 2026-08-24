import React from 'react';

export type JobStatus = 'saved' | 'applied' | 'screening' | 'interview' | 'offer' | 'rejected' | 'withdrawn';

interface Props {
  status: JobStatus;
}

const statusConfig: Record<JobStatus, { label: string; className: string }> = {
  saved: { label: 'Saved', className: 'job-status-saved' },
  applied: { label: 'Applied', className: 'job-status-applied' },
  screening: { label: 'Screening', className: 'job-status-screening' },
  interview: { label: 'Interview', className: 'job-status-interview' },
  offer: { label: 'Offer', className: 'job-status-offer' },
  rejected: { label: 'Rejected', className: 'job-status-rejected' },
  withdrawn: { label: 'Withdrawn', className: 'job-status-withdrawn' },
};

const JobStatusBadge: React.FC<Props> = ({ status }) => {
  const config = statusConfig[status] || statusConfig.saved;
  return <span className={`job-status-badge ${config.className}`}>{config.label}</span>;
};

export default JobStatusBadge;
