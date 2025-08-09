import { db } from '../firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';

// Simple service to fetch meeting data from Firestore
export const fetchMeetings = async () => {
  try {
    if (!db) {
      console.warn('Firebase not initialized');
      return [];
    }

    const meetingsRef = collection(db, 'meetings');
    const q = query(meetingsRef, orderBy('date', 'desc'), limit(10));
    const snapshot = await getDocs(q);
    
    const meetings = [];
    snapshot.forEach(doc => {
      meetings.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return meetings;
  } catch (error) {
    console.error('Error fetching meetings:', error);
    return [];
  }
};
