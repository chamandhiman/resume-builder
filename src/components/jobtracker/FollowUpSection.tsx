import React from 'react';
import { JobApplication } from '../../types';

interface Props {
  jobs: JobApplication[];
  onViewJob: (job: JobApplication) => void;
}

const FollowUpSection: React.FC<Props> = ({ jobs, onViewJob }) => {
  const today = new Date().toISOString().split('T')[0];
  const upcoming = jobs
    .filter((j) => j.followUpDate && j.followUpDate >= today)
    .sort((a, b) => new Date(a.followUpDate!).getTime() - new Date(b.followUpDate!).getTime())
    .slice(0, 5);

  if (upcoming.length === 0) return null;

  return (
    <div style={{ marginBottom: 16 }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        Upcoming Follow-ups
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {upcoming.map((job) => (
          <div key={job.id} className="job-card" style={{ padding: '10px 12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{job.companyName}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{job.jobTitle}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{new Date(job.followUpDate!).toLocaleDateString()}</div>
                <button className="btn btn-sm btn-outline" style={{ marginTop: 4 }} onClick={() => onViewJob(job)}>View Job</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FollowUpSection;
