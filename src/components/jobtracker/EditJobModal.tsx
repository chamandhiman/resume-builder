import React, { useEffect, useState } from 'react';
import { JobApplication } from '../../types';
import { useResume } from '../../hooks/useResume';
import { resumeStorage } from '../../services/resumeStorage';
import { cloudResumeService } from '../../services/cloudResumeService';
import { coverLetterStorage } from '../../services/coverLetterStorage';
import { cloudCoverLetterService } from '../../services/cloudCoverLetterService';
import { useAuth } from '../../hooks/useAuth';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (job: JobApplication) => void;
  job: JobApplication | null;
}

type ResumeMeta = { id: string; title: string };
type CoverLetterMeta = { id: string; title: string };

const EditJobModal: React.FC<Props> = ({ open, onClose, onSave, job }) => {
  const { isAuthenticated, user } = useAuth();
  const { resume } = useResume();
  const [resumes, setResumes] = useState<ResumeMeta[]>([]);
  const [coverLetters, setCoverLetters] = useState<CoverLetterMeta[]>([]);

  const [companyName, setCompanyName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [salary, setSalary] = useState('');
  const [status, setStatus] = useState<JobApplication['status']>('saved');
  const [appliedDate, setAppliedDate] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [resumeId, setResumeId] = useState('');
  const [coverLetterId, setCoverLetterId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !job) return;
    setCompanyName(job.companyName);
    setJobTitle(job.jobTitle);
    setLocation(job.location);
    setEmploymentType(job.employmentType);
    setJobUrl(job.jobUrl);
    setSalary(job.salary || '');
    setStatus(job.status);
    setAppliedDate(job.appliedDate || '');
    setInterviewDate(job.interviewDate || '');
    setFollowUpDate(job.followUpDate || '');
    setContactName(job.contactName || '');
    setContactEmail(job.contactEmail || '');
    setNotes(job.notes || '');
    setResumeId(job.resumeId || '');
    setCoverLetterId(job.coverLetterId || '');
    setError('');
  }, [open, job]);

  useEffect(() => {
    if (!open) return;
    const loadOptions = async () => {
      try {
        if (isAuthenticated && user) {
          const cloudResumes = await cloudResumeService.getCloudResumes(user.uid);
          setResumes(cloudResumes.map((r) => ({ id: r.id, title: r.title })));
          const cloudCoverLetters = await cloudCoverLetterService.getCloudCoverLetters(user.uid);
          setCoverLetters(cloudCoverLetters.map((c) => ({ id: c.id, title: c.title })));
        } else {
          setResumes(resumeStorage.getList().map((r) => ({ id: r.id, title: r.name || r.title || 'Untitled' })));
          setCoverLetters(coverLetterStorage.list().map((c) => ({ id: c.id, title: c.title })));
        }
      } catch {
        // ignore
      }
    };
    loadOptions();
  }, [open, isAuthenticated, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !jobTitle.trim()) {
      setError('Company name and job title are required.');
      return;
    }
    if (!job) return;
    const updated: JobApplication = {
      ...job,
      companyName: companyName.trim(),
      jobTitle: jobTitle.trim(),
      location: location.trim(),
      employmentType: employmentType.trim(),
      jobUrl: jobUrl.trim(),
      salary: salary.trim() || undefined,
      status,
      appliedDate: appliedDate || undefined,
      interviewDate: interviewDate || undefined,
      followUpDate: followUpDate || undefined,
      contactName: contactName.trim() || undefined,
      contactEmail: contactEmail.trim() || undefined,
      notes: notes.trim() || undefined,
      resumeId: resumeId || undefined,
      coverLetterId: coverLetterId || undefined,
      updatedAt: new Date().toISOString(),
    };
    onSave(updated);
    onClose();
  };

  if (!open || !job) return null;

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640, width: '95%' }}>
        <h3 className="auth-title">Edit Job</h3>
        {error && <p className="auth-subtitle" style={{ color: 'var(--error)' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '70vh', overflowY: 'auto', paddingRight: 4 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="cover-letter-field">
                <label>Company Name *</label>
                <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
              </div>
              <div className="cover-letter-field">
                <label>Job Title *</label>
                <input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="cover-letter-field">
                <label>Location</label>
                <input value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
              <div className="cover-letter-field">
                <label>Employment Type</label>
                <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}>
                  <option value="">Select</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                  <option value="Freelance">Freelance</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="cover-letter-field">
                <label>Job URL</label>
                <input value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} />
              </div>
              <div className="cover-letter-field">
                <label>Salary</label>
                <input value={salary} onChange={(e) => setSalary(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div className="cover-letter-field">
                <label>Status</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as JobApplication['status'])}>
                  <option value="saved">Saved</option>
                  <option value="applied">Applied</option>
                  <option value="screening">Screening</option>
                  <option value="interview">Interview</option>
                  <option value="offer">Offer</option>
                  <option value="rejected">Rejected</option>
                  <option value="withdrawn">Withdrawn</option>
                </select>
              </div>
              <div className="cover-letter-field">
                <label>Applied Date</label>
                <input type="date" value={appliedDate} onChange={(e) => setAppliedDate(e.target.value)} />
              </div>
              <div className="cover-letter-field">
                <label>Interview Date</label>
                <input type="date" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)} />
              </div>
            </div>
            <div className="cover-letter-field">
              <label>Follow-up Date</label>
              <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="cover-letter-field">
                <label>Contact Name</label>
                <input value={contactName} onChange={(e) => setContactName(e.target.value)} />
              </div>
              <div className="cover-letter-field">
                <label>Contact Email</label>
                <input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="cover-letter-field">
                <label>Resume</label>
                <select value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
                  <option value="">None</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>{r.title}</option>
                  ))}
                </select>
              </div>
              <div className="cover-letter-field">
                <label>Cover Letter</label>
                <select value={coverLetterId} onChange={(e) => setCoverLetterId(e.target.value)}>
                  <option value="">None</option>
                  {coverLetters.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="cover-letter-field">
              <label>Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
            </div>
          </div>
          <div className="modal-actions" style={{ marginTop: 16 }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-auth-primary">Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditJobModal;
