import { ResumeData } from '../types';
import { getFirebaseDb, isFirebaseAvailable } from '../lib/firebase';
import { doc, setDoc, getDoc, deleteDoc, collection, getDocs, query, where, serverTimestamp } from 'firebase/firestore';
import { validateResumeData } from './validation';

const COLLECTION_PATH = (userId: string) => `users/${userId}/resumes`;

export interface CloudResumeMeta {
  id: string;
  title: string;
  templateId: string;
  createdAt: string;
  updatedAt: string;
}

export const cloudResumeService = {
  async createCloudResume(userId: string, resume: ResumeData): Promise<string> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(collection(db, COLLECTION_PATH(userId)));
    const id = ref.id;
    await setDoc(ref, {
      id,
      title: resume.personalInfo.fullName,
      templateId: resume.templateId,
      resumeData: JSON.parse(JSON.stringify(resume)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  },

  async getCloudResumes(userId: string): Promise<CloudResumeMeta[]> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const q = query(collection(db, COLLECTION_PATH(userId)));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d: any) => {
      const data = d.data() as any;
      const rawTitle = data.title ?? 'Untitled Resume';
      return {
        id: data.id ?? d.id,
        title: rawTitle.replace(/<[^>]*>/g, '').trim() || 'Untitled Resume',
        templateId: data.templateId ?? 'neon-pro',
        createdAt: data.createdAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? new Date().toISOString(),
      };
    });
  },

  async getCloudResume(userId: string, resumeId: string): Promise<ResumeData | null> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(db, COLLECTION_PATH(userId), resumeId);
    const snapshot = await getDoc(ref);
    if (!snapshot.exists()) return null;
    const data = snapshot.data() as any;
    const raw = (data.resumeData as ResumeData) ?? null;
    if (!raw) return null;
    return validateResumeData(raw);
  },

  async saveCloudResume(userId: string, resume: ResumeData): Promise<void> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(db, COLLECTION_PATH(userId), resume.id);
    await setDoc(ref, {
      id: resume.id,
      title: resume.personalInfo.fullName,
      templateId: resume.templateId,
      resumeData: JSON.parse(JSON.stringify(resume)),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  },

  async deleteCloudResume(userId: string, resumeId: string): Promise<void> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(db, COLLECTION_PATH(userId), resumeId);
    await deleteDoc(ref);
  },
};
