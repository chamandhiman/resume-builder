import { JobApplication } from '../types';
import { getFirebaseDb, isFirebaseAvailable } from '../lib/firebase';
import { doc, setDoc, getDoc, deleteDoc, collection, getDocs, query, serverTimestamp } from 'firebase/firestore';

const COLLECTION_PATH = (userId: string) => `users/${userId}/jobApplications`;

export const cloudJobTrackerService = {
  async createCloudJob(userId: string, job: JobApplication): Promise<string> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(collection(db, COLLECTION_PATH(userId)));
    const id = ref.id;
    await setDoc(ref, {
      id,
      jobData: JSON.parse(JSON.stringify(job)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  },

  async getCloudJobs(userId: string): Promise<JobApplication[]> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const q = query(collection(db, COLLECTION_PATH(userId)));
    const snapshot = await getDocs(q);
    const results: JobApplication[] = [];
    for (const d of snapshot.docs) {
      const data = d.data() as any;
      const job = (data.jobData as JobApplication) || {};
      results.push({
        id: job.id ?? d.id,
        companyName: job.companyName ?? '',
        jobTitle: job.jobTitle ?? '',
        location: job.location ?? '',
        employmentType: job.employmentType ?? '',
        jobUrl: job.jobUrl ?? '',
        salary: job.salary,
        status: job.status ?? 'saved',
        appliedDate: job.appliedDate,
        interviewDate: job.interviewDate,
        followUpDate: job.followUpDate,
        contactName: job.contactName,
        contactEmail: job.contactEmail,
        notes: job.notes,
        resumeId: job.resumeId,
        coverLetterId: job.coverLetterId,
        createdAt: job.createdAt ?? new Date().toISOString(),
        updatedAt: job.updatedAt ?? new Date().toISOString(),
      });
    }
    return results;
  },

  async getCloudJob(userId: string, jobId: string): Promise<JobApplication | null> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(db, COLLECTION_PATH(userId), jobId);
    const snapshot = await getDoc(ref);
    if (!snapshot.exists()) return null;
    const data = snapshot.data() as any;
    return (data.jobData as JobApplication) ?? null;
  },

  async saveCloudJob(userId: string, job: JobApplication): Promise<void> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(db, COLLECTION_PATH(userId), job.id);
    await setDoc(ref, {
      id: job.id,
      jobData: JSON.parse(JSON.stringify(job)),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  },

  async deleteCloudJob(userId: string, jobId: string): Promise<void> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(db, COLLECTION_PATH(userId), jobId);
    await deleteDoc(ref);
  },
};
