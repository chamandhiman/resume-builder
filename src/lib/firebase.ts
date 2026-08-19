import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let app: ReturnType<typeof initializeApp> | null = null;
let auth: ReturnType<typeof getAuth> | null = null;
let db: ReturnType<typeof getFirestore> | null = null;

export function initFirebase() {
  if (app) return { app, auth, db };

  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (err) {
    console.error('Firebase initialization failed. Check your environment variables.', err);
  }

  return { app, auth, db };
}

export function getFirebaseAuth() {
  if (!auth) throw new Error('Firebase Auth is not initialized. Check your Firebase configuration.');
  return auth;
}

export function getFirebaseDb() {
  if (!db) throw new Error('Firebase Firestore is not initialized. Check your Firebase configuration.');
  return db;
}

export function isFirebaseAvailable() {
  return !!auth && !!db;
}