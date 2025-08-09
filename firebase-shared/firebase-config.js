import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Unified Firebase configuration for meetingcardapp project
// Used by: Beelzebub's Tales reading group, RSVP widgets, meeting cards
const firebaseConfig = {
  apiKey: "AIzaSyCDDAhiIzuhswSowJJyrSkivcJZRSSjNXQ",
  authDomain: "meetingcardapp.firebaseapp.com",
  projectId: "meetingcardapp",
  storageBucket: "meetingcardapp.firebasestorage.app",
  messagingSenderId: "1014603944277",
  appId: "1:1014603944277:web:1557bff16ab33658e61fdc"
};

// Initialize Firebase (singleton pattern)
let app;
let db;
let auth;

const initializeFirebase = () => {
  if (!app) {
    try {
      app = initializeApp(firebaseConfig);
      db = getFirestore(app);
      auth = getAuth(app);
      console.log('Firebase initialized successfully for meetingcardapp project');
    } catch (error) {
      console.error('Firebase initialization error:', error);
      db = null;
      auth = null;
    }
  }
  return { app, db, auth };
};

// Auto-initialize
initializeFirebase();

export { db, auth, firebaseConfig };
export default app;
