import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signInWithPopup, GoogleAuthProvider, signOut, sendPasswordResetEmail, deleteUser, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, deleteDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb, isFirebaseAvailable } from '../lib/firebase';

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  isPremium: boolean;
}

export interface AuthService {
  getCurrentUser(): AuthUser | null;
  signInWithEmail(email: string, password: string): Promise<AuthUser>;
  signUpWithEmail(email: string, password: string, name: string): Promise<AuthUser>;
  signInWithGoogle(): Promise<AuthUser>;
  signOut(): Promise<void>;
  sendPasswordResetEmail(email: string): Promise<void>;
  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void;
  deleteAccount(password?: string): Promise<void>;
}

function mapFirebaseUser(user: any): AuthUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? '',
    photoURL: user.photoURL ?? undefined,
    isPremium: false,
  };
}

export const authService: AuthService = {
  getCurrentUser() {
    if (!isFirebaseAvailable()) return null;
    const auth = getFirebaseAuth();
    return mapFirebaseUser(auth.currentUser);
  },

  async signInWithEmail(email: string, password: string) {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use authentication.');
    const auth = getFirebaseAuth();
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return mapFirebaseUser(credential.user)!;
  },

  async signUpWithEmail(email: string, password: string, name: string) {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use authentication.');
    const auth = getFirebaseAuth();
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    return mapFirebaseUser(credential.user)!;
  },

  async signInWithGoogle() {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use authentication.');
    const auth = getFirebaseAuth();
    const provider = new GoogleAuthProvider();
    const credential = await signInWithPopup(auth, provider);
    return mapFirebaseUser(credential.user)!;
  },

  async signOut() {
    if (!isFirebaseAvailable()) return;
    const auth = getFirebaseAuth();
    await signOut(auth);
  },

  async sendPasswordResetEmail(email: string) {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use authentication.');
    const auth = getFirebaseAuth();
    await sendPasswordResetEmail(auth, email);
  },

  async deleteAccount(password?: string) {
    if (!isFirebaseAvailable()) throw new Error('Firebase is not configured. Please add your Firebase credentials to use authentication.');
    const auth = getFirebaseAuth();
    const user = auth.currentUser;
    if (!user) throw new Error('No authenticated user.');
    if (password) {
      const credential = EmailAuthProvider.credential(user.email!, password);
      await reauthenticateWithCredential(user, credential);
    }
    const uid = user.uid;
    const db = getFirebaseDb();
    const collections = [
      `users/${uid}/resumes`,
      `users/${uid}/coverLetters`,
      `users/${uid}/jobApplications`,
    ];
    for (const path of collections) {
      const q = query(collection(db, path));
      const snapshot = await getDocs(q);
      const deletions = snapshot.docs.map((d: any) => deleteDoc(d.ref));
      await Promise.all(deletions);
    }
    await deleteUser(user);
  },

  onAuthStateChanged(callback) {
    if (!isFirebaseAvailable()) {
      callback(null);
      return () => {};
    }
    const auth = getFirebaseAuth();
    return onAuthStateChanged(auth, (user: any) => {
      callback(mapFirebaseUser(user));
    });
  },
};
