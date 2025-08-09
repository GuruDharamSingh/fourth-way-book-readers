import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Firebase configuration - unified config for meetingcardapp project
// This ensures all components (Beelzebub's Tales, RSVP widgets, etc.) use the same Firestore instance
const firebaseConfig = {
  apiKey: "AIzaSyCDDAhiIzuhswSowJJyrSkivcJZRSSjNXQ",
  authDomain: "meetingcardapp.firebaseapp.com",
  projectId: "meetingcardapp",
  storageBucket: "meetingcardapp.firebasestorage.app",
  messagingSenderId: "1014603944277",
  appId: "1:1014603944277:web:1557bff16ab33658e61fdc"
};

// Initialize Firebase
let app;
let db;
let auth;

try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  console.log('Firebase initialized successfully for meetingcardapp project');
} catch (error) {
  console.error('Firebase initialization error:', error);
  // Fallback to prevent app crashes
  db = null;
  auth = null;
}

export { db, auth };
export default app;
