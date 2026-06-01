// HealthMind AI — Firebase Configuration
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBCE4nXS0mWfWvxLadMQBPWAlBsJFS1_hw",
  authDomain: "healthmind-ai-39281.firebaseapp.com",
  projectId: "healthmind-ai-39281",
  storageBucket: "healthmind-ai-39281.firebasestorage.app",
  messagingSenderId: "587908024754",
  appId: "1:587908024754:web:5f2623ab98e97a1bc0fcab"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
