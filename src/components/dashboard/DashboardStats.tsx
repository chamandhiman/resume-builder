import React from 'react';
import { FileText, Download, Layout, Mail } from 'lucide-react';

interface Stats {
  totalResumes: number;
  totalDownloads: number;
  templatesUsed: number;
  lastActive: string;
  totalCoverLetters: number;
  totalJobs: number;
}

interface Props {
  stats: Stats;
}

const DashboardStats: React.FC<Props> = ({ stats }) => {
  const items = [
    { label: 'Total Resumes', value: stats.totalResumes, icon: FileText },
    { label: 'Templates Used', value: stats.templatesUsed, icon: Layout },
    { label: 'Cover Letters', value: stats.totalCoverLetters, icon: Mail },
    { label: 'Downloads', value: stats.totalDownloads, icon: Download },
  ];

  return (
    <div className="dashboard-stats">
      {items.map((item) => (
        <div key={item.label} className="dashboard-stat-card">
          <div className="dashboard-stat-icon">
            <item.icon size={18} />
          </div>
          <div className="dashboard-stat-content">
            <div className="dashboard-stat-value">{item.value}</div>
            <div className="dashboard-stat-label">{item.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
