import React from 'react';
import { Activity } from '../../services/activityService';

interface Props {
  activities: Activity[];
}

const RecentActivity: React.FC<Props> = ({ activities }) => {
  const formatRelativeTime = (timestamp: number) => {
    const diffMs = Date.now() - timestamp;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  if (!activities.length) {
    return (
      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h3 className="dashboard-section-title">Recent Activity</h3>
        </div>
        <p className="dashboard-empty-subtitle">No activity yet. Start creating or editing resumes to see updates here.</p>
      </div>
    );
  }

  return (
    <div className="dashboard-section">
      <div className="dashboard-section-header">
        <h3 className="dashboard-section-title">Recent Activity</h3>
      </div>
      <div className="dashboard-activity-list">
        {activities.slice(0, 8).map((activity) => (
          <div key={activity.id} className="dashboard-activity-item">
            <div className="dashboard-activity-dot" />
            <div className="dashboard-activity-content">
              <div className="dashboard-activity-label">{activity.label}</div>
              {activity.description && (
                <div className="dashboard-activity-description">{activity.description}</div>
              )}
              <div className="dashboard-activity-time">{formatRelativeTime(activity.timestamp)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivity;
