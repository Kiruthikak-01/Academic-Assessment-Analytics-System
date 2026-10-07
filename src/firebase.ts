import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  type Firestore,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

export const app: FirebaseApp | null = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db: Firestore | null = app ? getFirestore(app) : null;

export interface StaffProfilePayload {
  name: string;
  username: string;
  staffId: string;
  email: string;
  department: string;
  qualification: string;
  experience: string;
  position: string;
  createdAt?: string;
}

export const registerStaffWithFirebase = async (payload: StaffProfilePayload & { password: string }) => {
  if (!auth || !db) {
    throw new Error('Firebase is not configured. Add your Firebase environment values first.');
  }

  const userCredential = await createUserWithEmailAndPassword(auth, payload.email, payload.password);

  await updateProfile(userCredential.user, {
    displayName: payload.name,
  });

  await setDoc(doc(db, 'staff', userCredential.user.uid), {
    name: payload.name,
    username: payload.username,
    staffId: payload.staffId,
    email: payload.email,
    department: payload.department,
    qualification: payload.qualification,
    experience: payload.experience,
    position: payload.position,
    createdAt: new Date().toISOString(),
  });

  return userCredential.user;
};

export const signInStaffWithFirebase = async (email: string, password: string) => {
  if (!auth) {
    throw new Error('Firebase is not configured. Add your Firebase environment values first.');
  }

  return signInWithEmailAndPassword(auth, email, password);
};

export const signOutStaffFromFirebase = async () => {
  if (!auth) return;
  await signOut(auth);
};

export const getStaffProfile = async (uid: string) => {
  if (!db) return null;

  const docRef = doc(db, 'staff', uid);
  const snapshot = await getDoc(docRef);
  return snapshot.exists() ? snapshot.data() : null;
};

export const subscribeToAuth = (callback: (user: User | null) => void) => {
  if (!auth) {
    callback(null);
    return () => undefined;
  }

  return onAuthStateChanged(auth, callback);
};
