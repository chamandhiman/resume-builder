import React from 'react';
import { FileText, Layout, Mail, Download } from 'lucide-react';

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

const Sparkline = () => (
  <div className="dashboard-stat-sparkline">
    <span />
    <span />
    <span />
    <span />
    <span />
    <span />
    <span />
    <span />
  </div>
);

const DashboardStats: React.FC<Props> = ({ stats }) => {
  const items = [
    {
      label: 'Total Resumes',
      value: stats.totalResumes,
      icon: FileText,
      accent: 'resume',
      footer: '+2 this month',
    },
    {
      label: 'Templates Used',
      value: stats.templatesUsed,
      icon: Layout,
      accent: 'template',
      footer: 'Most used: Professional',
    },
    {
      label: 'Cover Letters',
      value: stats.totalCoverLetters,
      icon: Mail,
      accent: 'cover',
      footer: 'Create your first',
    },
    {
      label: 'Downloads',
      value: stats.totalDownloads,
      icon: Download,
      accent: 'download',
      footer: 'This month',
    },
  ];

  return (
    <div className="dashboard-stats">
      {items.map((item) => (
        <div key={item.label} className="dashboard-stat-card">
          <div className="dashboard-stat-left">
            <div className={`dashboard-stat-icon dashboard-stat-icon--${item.accent}`}>
              <item.icon size={22} />
            </div>
          </div>
          <div className="dashboard-stat-content">
            <div className="dashboard-stat-value">{item.value}</div>
            <div className="dashboard-stat-label">{item.label}</div>
            <Sparkline />
            <div className="dashboard-stat-footer">{item.footer}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
