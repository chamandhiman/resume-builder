import React from 'react';

interface Props {
  total: number;
  applied: number;
  interviews: number;
  offers: number;
}

const JobTrackerStats: React.FC<Props> = ({ total, applied, interviews, offers }) => {
  const items = [
    { label: 'Total Applications', value: total },
    { label: 'Applied', value: applied },
    { label: 'Interviews', value: interviews },
    { label: 'Offers', value: offers },
  ];

  return (
    <div className="job-stats">
      {items.map((item) => (
        <div key={item.label} className="job-stat-card">
          <div className="job-stat-value">{item.value}</div>
          <div className="job-stat-label">{item.label}</div>
        </div>
      ))}
    </div>
  );
};

export default JobTrackerStats;
