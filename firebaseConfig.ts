
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyB3oxue6gNGGwtKifvk9n1PGaYnZ_suIwA',
  authDomain: 'campusconnect-fac62.firebaseapp.com',
  projectId: 'campusconnect-fac62',
  storageBucket: 'campusconnect-fac62.firebasestorage.app',
  messagingSenderId: '594215144538',
  appId: '1:594215144538:web:c2e4932ef8ad830e91dc63',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

export default app;
