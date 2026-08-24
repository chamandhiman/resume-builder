import React, { useCallback } from 'react';
import { DownloadRecord } from '../../services/downloadHistoryService';
import DownloadRow from './DownloadRow';
import { exportService } from '../../services/exportService';
import { cloudResumeService } from '../../services/cloudResumeService';
import { resumeStorage } from '../../services/resumeStorage';
import { useAuth } from '../../hooks/useAuth';
import { activityService } from '../../services/activityService';

interface Props {
  records: DownloadRecord[];
  onOpenResume: (record: DownloadRecord) => void;
  onDelete: (id: string) => void;
  onRefresh: () => void;
}

const DownloadList: React.FC<Props> = ({ records, onOpenResume, onDelete, onRefresh }) => {
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const { isAuthenticated, user } = useAuth();

  const handleDownloadAgain = useCallback(async (record: DownloadRecord) => {
    setDownloadingId(record.id);
    setError(null);
    try {
      let resumeData = resumeStorage.load();
      if (isAuthenticated && user) {
        const cloudData = await cloudResumeService.getCloudResume(user.uid, record.resumeId);
        if (cloudData) {
          resumeData = cloudData;
        }
      }
      const result = await exportService.export(record.format, resumeData, null, resumeData.personalInfo.fullName || 'resume');
      if (result.success) {
        activityService.add({ type: 'resume_downloaded', label: 'Resume downloaded', description: record.resumeTitle });
      } else {
        setError(result.error || 'Download failed.');
      }
    } catch {
      setError('Unable to generate the file. Please try again.');
    } finally {
      setDownloadingId(null);
      onRefresh();
    }
  }, [isAuthenticated, user, onRefresh]);

  return (
    <div className="download-list-wrapper">
      {error && (
        <div className="download-list-error">
          {error}
          <button className="btn btn-sm btn-outline" onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}
      <div className="download-list">
        <div className="download-list-header">
          <div className="download-row-primary">Resume</div>
          <div className="download-row-format">Format</div>
          <div className="download-row-date">Downloaded</div>
          <div className="download-row-actions">Actions</div>
        </div>
        {records.map((record) => (
          <DownloadRow
            key={record.id}
            record={record}
            onDownloadAgain={handleDownloadAgain}
            onOpenResume={onOpenResume}
            onDelete={onDelete}
            downloading={downloadingId === record.id}
          />
        ))}
      </div>
    </div>
  );
};

export default DownloadList;
