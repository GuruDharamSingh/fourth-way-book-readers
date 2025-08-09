import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  where,
  orderBy,
  arrayUnion,
  arrayRemove,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';

// ==========================================
// MEETINGS SERVICES - UNIFIED CARD SYSTEM
// ==========================================

export const firestoreService = {
  // Get all meetings with real-time updates
  subscribeToMeetings: (callback) => {
    if (!db) {
      console.warn('Firestore not initialized');
      callback([]);
      return () => {};
    }

    try {
      const meetingsRef = collection(db, 'meetings');
      const q = query(meetingsRef, orderBy('date', 'asc'));
      
      return onSnapshot(q, (snapshot) => {
        const meetings = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        callback(meetings);
      }, (error) => {
        console.error('Error fetching meetings:', error);
        callback([]);
      });
    } catch (error) {
      console.error('Error setting up meetings subscription:', error);
      callback([]);
      return () => {};
    }
  },

  // Add a new meeting
  addMeeting: async (meetingData) => {
    if (!db) throw new Error('Firestore not initialized');
    
    const meetingsRef = collection(db, 'meetings');
    return addDoc(meetingsRef, {
      ...meetingData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      attendees: [],
      interested: [],
      notAttending: []
    });
  },

  // Update meeting
  updateMeeting: async (meetingId, updates) => {
    if (!db) throw new Error('Firestore not initialized');
    
    const meetingRef = doc(db, 'meetings', meetingId);
    return updateDoc(meetingRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  },

  // RSVP to meeting
  rsvpToMeeting: async (meetingId, userId, rsvpType, previousRsvp = null) => {
    if (!db) throw new Error('Firestore not initialized');
    
    const meetingRef = doc(db, 'meetings', meetingId);
    const updates = {};

    // Remove from previous RSVP list if exists
    if (previousRsvp) {
      updates[`${previousRsvp}`] = arrayRemove(userId);
    }

    // Add to new RSVP list
    if (rsvpType && rsvpType !== 'none') {
      updates[rsvpType] = arrayUnion(userId);
    }

    return updateDoc(meetingRef, updates);
  },

  // Delete meeting
  deleteMeeting: async (meetingId) => {
    if (!db) throw new Error('Firestore not initialized');
    
    const meetingRef = doc(db, 'meetings', meetingId);
    return deleteDoc(meetingRef);
  },

  // Get user's RSVPs
  getUserRSVPs: async (userId) => {
    if (!db) {
      console.warn('Firestore not initialized');
      return [];
    }

    try {
      const meetingsRef = collection(db, 'meetings');
      const snapshot = await getDocs(meetingsRef);
      
      return snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(meeting => 
          meeting.attendees?.includes(userId) ||
          meeting.interested?.includes(userId) ||
          meeting.notAttending?.includes(userId)
        );
    } catch (error) {
      console.error('Error fetching user RSVPs:', error);
      return [];
    }
  }
};

export default firestoreService;
