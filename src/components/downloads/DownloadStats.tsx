import React from 'react';

interface Props {
  total: number;
  pdf: number;
  docx: number;
  thisMonth: number;
}

const DownloadStats: React.FC<Props> = ({ total, pdf, docx, thisMonth }) => {
  const items = [
    { label: 'Total Downloads', value: total },
    { label: 'PDF', value: pdf },
    { label: 'DOCX', value: docx },
    { label: 'This Month', value: thisMonth },
  ];
  return (
    <div className="download-stats">
      {items.map((item) => (
        <div key={item.label} className="download-stat-card">
          <span className="download-stat-value">{item.value}</span>
          <span className="download-stat-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default DownloadStats;
