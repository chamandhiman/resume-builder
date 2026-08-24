import { CoverLetter } from '../types';
import { getFirebaseDb, isFirebaseAvailable } from '../lib/firebase';
import { doc, setDoc, getDoc, deleteDoc, collection, getDocs, query, serverTimestamp } from 'firebase/firestore';

const COLLECTION_PATH = (userId: string) => `users/${userId}/coverLetters`;

export const cloudCoverLetterService = {
  async createCloudCoverLetter(userId: string, coverLetter: CoverLetter): Promise<string> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(collection(db, COLLECTION_PATH(userId)));
    const id = ref.id;
    await setDoc(ref, {
      id,
      coverLetterData: JSON.parse(JSON.stringify(coverLetter)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  },

  async getCloudCoverLetters(userId: string): Promise<CoverLetter[]> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const q = query(collection(db, COLLECTION_PATH(userId)));
    const snapshot = await getDocs(q);
    const results: CoverLetter[] = [];
    for (const d of snapshot.docs) {
      const data = d.data() as any;
      const coverLetter = (data.coverLetterData as CoverLetter) || {};
      results.push({
        id: coverLetter.id ?? d.id,
        title: coverLetter.title ?? 'Untitled Cover Letter',
        recipientName: coverLetter.recipientName ?? '',
        companyName: coverLetter.companyName ?? '',
        jobTitle: coverLetter.jobTitle ?? '',
        jobDescription: coverLetter.jobDescription ?? '',
        opening: coverLetter.opening ?? '',
        body: coverLetter.body ?? '',
        closing: coverLetter.closing ?? '',
        senderName: coverLetter.senderName ?? '',
        senderEmail: coverLetter.senderEmail ?? '',
        senderPhone: coverLetter.senderPhone ?? '',
        resumeId: coverLetter.resumeId,
        createdAt: coverLetter.createdAt ?? new Date().toISOString(),
        updatedAt: coverLetter.updatedAt ?? new Date().toISOString(),
      });
    }
    return results;
  },

  async getCloudCoverLetter(userId: string, coverLetterId: string): Promise<CoverLetter | null> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(db, COLLECTION_PATH(userId), coverLetterId);
    const snapshot = await getDoc(ref);
    if (!snapshot.exists()) return null;
    const data = snapshot.data() as any;
    return (data.coverLetterData as CoverLetter) ?? null;
  },

  async saveCloudCoverLetter(userId: string, coverLetter: CoverLetter): Promise<void> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(db, COLLECTION_PATH(userId), coverLetter.id);
    await setDoc(ref, {
      id: coverLetter.id,
      coverLetterData: JSON.parse(JSON.stringify(coverLetter)),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  },

  async deleteCloudCoverLetter(userId: string, coverLetterId: string): Promise<void> {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use cloud features.');
    const db = getFirebaseDb();
    const ref = doc(db, COLLECTION_PATH(userId), coverLetterId);
    await deleteDoc(ref);
  },
};
