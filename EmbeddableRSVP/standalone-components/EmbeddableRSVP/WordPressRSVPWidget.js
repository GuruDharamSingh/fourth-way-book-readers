/**
 * WordPress Embeddable RSVP Widget
 * Based on your existing RSVPInApp and RSVPContainer components
 * Integrates with your Firebase backend and SendGrid email system
 * 
 * Usage in WordPress:
 * <div id="rsvp-widget" 
 *      data-meeting-id="your-meeting-id" 
 *      data-firebase-config='{"apiKey":"..."}'>
 * </div>
 * <script src="path/to/wordpress-rsvp-widget.js"></script>
 */

import React, { useState, useEffect, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc,
  onSnapshot, 
  collection, 
  query, 
  where,
  serverTimestamp
} from 'firebase/firestore';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged 
} from 'firebase/auth';

/**
 * WordPress RSVP Widget Component
 * Self-contained with Firebase integration and SendGrid email automation
 */
const WordPressRSVPWidget = ({ 
  meetingId,
  firebaseConfig,
  apiUrl = null,
  guestMode = true,
  showEventDetails = true,
  showStats = true,
  compact = true,
  theme = 'default',
  onRSVPChange = null,
  widgetId = 'rsvp-widget'
}) => {
  // State management
  const [user, setUser] = useState(null);
  const [currentStatus, setCurrentStatus] = useState(null);
  const [rsvps, setRsvps] = useState([]);
  const [stats, setStats] = useState({ attending: 0, interested: 0, not_attending: 0, total: 0 });
  const [meetingData, setMeetingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [guestInfo, setGuestInfo] = useState({ email: '', name: '' });
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [firebase, setFirebase] = useState({ app: null, db: null, auth: null });

  // Initialize Firebase when component mounts
  useEffect(() => {
    try {
      const app = initializeApp(firebaseConfig, `wordpress-widget-${widgetId}`);
      const db = getFirestore(app);
      const auth = getAuth(app);
      
      setFirebase({ app, db, auth });
      
      // Set up auth listener
      const unsubscribe = onAuthStateChanged(auth, (authUser) => {
        setUser(authUser);
        setLoading(false);
      });

      return unsubscribe;
    } catch (err) {
      console.error('Firebase initialization failed:', err);
      setError('Failed to initialize widget');
      setLoading(false);
    }
  }, [firebaseConfig, widgetId]);

  // Subscribe to meeting data and RSVPs
  useEffect(() => {
    if (!firebase.db || !meetingId) return;

    const unsubscribers = [];

    // Subscribe to meeting data
    const meetingRef = doc(firebase.db, 'meetings', meetingId);
    const meetingUnsub = onSnapshot(meetingRef, (doc) => {
      if (doc.exists()) {
        setMeetingData({ id: doc.id, ...doc.data() });
      } else {
        setError('Meeting not found');
      }
    }, (err) => {
      console.error('Error loading meeting:', err);
      setError('Failed to load meeting data');
    });
    unsubscribers.push(meetingUnsub);

    // Subscribe to RSVPs for stats
    const rsvpsQuery = query(
      collection(firebase.db, 'rsvps'),
      where('meetingId', '==', meetingId)
    );
    const rsvpsUnsub = onSnapshot(rsvpsQuery, (snapshot) => {
      const rsvpsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRsvps(rsvpsData);
      
      // Calculate stats using Firebase status values (yes, maybe, no)
      const calculatedStats = {
        attending: rsvpsData.filter(r => r.status === 'yes').length,
        interested: rsvpsData.filter(r => r.status === 'maybe').length,
        not_attending: rsvpsData.filter(r => r.status === 'no').length,
        total: rsvpsData.length
      };
      setStats(calculatedStats);
    }, (err) => {
      console.error('Error loading RSVPs:', err);
    });
    unsubscribers.push(rsvpsUnsub);

    return () => unsubscribers.forEach(unsub => unsub());
  }, [firebase.db, meetingId]);

  // Get current user's RSVP
  useEffect(() => {
    if (!firebase.db || !user || !meetingId) return;

    const userRsvpRef = doc(firebase.db, 'rsvps', `${meetingId}_${user.uid}`);
    const unsubscribe = onSnapshot(userRsvpRef, (doc) => {
      if (doc.exists()) {
        const rsvpData = doc.data();
        // Map Firebase status back to component format
        const statusMapping = {
          'yes': 'attending',
          'maybe': 'interested', 
          'no': 'not_attending'
        };
        setCurrentStatus(statusMapping[rsvpData.status] || rsvpData.status);
      } else {
        setCurrentStatus(null);
      }
    });

    return unsubscribe;
  }, [firebase.db, user, meetingId]);

  // RSVP status mapping for SendGrid compatibility
  const statusMapping = {
    'attending': 'yes',
    'interested': 'maybe',  // interested = maybe for SendGrid
    'not_attending': 'no'
  };

  // Handle guest authentication (for WordPress embedding)
  const handleGuestAuth = async () => {
    if (!guestInfo.email || !guestInfo.name) {
      setError('Please provide your name and email');
      return;
    }

    try {
      setLoading(true);
      // Sign in anonymously and store guest info
      const userCredential = await signInAnonymously(firebase.auth);
      const anonymousUser = userCredential.user;
      
      // Store guest info for SendGrid emails
      await setDoc(doc(firebase.db, 'users', anonymousUser.uid), {
        email: guestInfo.email,
        displayName: guestInfo.name,
        isAnonymous: true,
        createdAt: serverTimestamp()
      });

      // Update user object with guest info for RSVP system
      const enhancedUser = {
        ...anonymousUser,
        email: guestInfo.email,
        displayName: guestInfo.name
      };
      setUser(enhancedUser);
      setShowGuestForm(false);
      setError(null);
    } catch (err) {
      console.error('Guest authentication failed:', err);
      setError('Failed to authenticate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // RSVP update function with SendGrid integration
  const updateRSVP = async (newStatus) => {
    if (!firebase.db || !user || !meetingId) return;

    setUpdating(true);
    setError(null);

    try {
      const rsvpRef = doc(firebase.db, 'rsvps', `${meetingId}_${user.uid}`);
      
      // Check existing RSVP
      const existingRsvp = await getDoc(rsvpRef);
      const existingData = existingRsvp.exists() ? existingRsvp.data() : {};

      // Convert component status to Firebase format for SendGrid
      const firebaseStatus = newStatus ? statusMapping[newStatus] : null;

      if (!firebaseStatus && newStatus) {
        console.warn('Unknown status:', newStatus);
        return;
      }

      // Build RSVP data with all required fields for SendGrid
      const rsvpData = {
        ...existingData,
        meetingId,
        userId: user.uid,
        status: firebaseStatus, // 'yes', 'maybe', 'no' for SendGrid
        userEmail: user.email || guestInfo.email,
        userName: user.displayName || guestInfo.name || 'Guest',
        userPhoto: user.photoURL || null,
        updatedAt: serverTimestamp(),
        createdAt: existingData.createdAt || serverTimestamp(),
        // Add meeting context for SendGrid emails
        meetingTitle: meetingData?.title || 'Meeting',
        meetingDate: meetingData?.date || null,
        meetingTime: meetingData?.time || null,
        meetingLocation: meetingData?.location || 'TBD'
      };

      // Clear RSVP if status is null
      if (!firebaseStatus) {
        // For clearing RSVP, we might want to delete the document
        // But for now, we'll set status to empty to trigger Firebase Function
        rsvpData.status = '';
      }

      // Save to Firestore (this triggers your SendGrid Firebase Function)
      await setDoc(rsvpRef, rsvpData, { merge: true });

      console.log('✅ WordPress widget RSVP updated with SendGrid integration');

      // Call parent callback
      if (onRSVPChange) {
        onRSVPChange(newStatus, user, meetingData);
      }

    } catch (err) {
      console.error('❌ WordPress widget RSVP error:', err);
      setError('Failed to update RSVP. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  // RSVP options
  const rsvpOptions = [
    { value: 'attending', label: '✓ Going', color: '#28a745', emoji: '✅' },
    { value: 'interested', label: '★ Interested', color: '#ffc107', emoji: '🤔' },
    { value: 'not_attending', label: '✗ Can\'t Go', color: '#dc3545', emoji: '❌' }
  ];

  // Theme styles
  const getThemeStyles = () => {
    const baseStyles = {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      maxWidth: '100%',
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      backgroundColor: '#fff',
      padding: '1rem',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    };

    const themeVariants = {
      default: baseStyles,
      wordpress: {
        ...baseStyles,
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontFamily: 'inherit'
      },
      minimal: {
        ...baseStyles,
        border: 'none',
        boxShadow: 'none',
        padding: '0.5rem'
      }
    };

    return themeVariants[theme] || themeVariants.default;
  };

  // Button styles
  const getButtonStyle = (option, isSelected) => ({
    backgroundColor: isSelected ? option.color : 'transparent',
    color: isSelected ? '#fff' : option.color,
    border: `1px solid ${option.color}`,
    borderRadius: '4px',
    padding: '0.5rem 0.75rem',
    margin: '0.25rem',
    cursor: updating ? 'not-allowed' : 'pointer',
    opacity: updating ? 0.7 : 1,
    fontSize: '0.875rem',
    fontWeight: '500',
    transition: 'all 0.2s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem'
  });

  // Render loading state
  if (loading) {
    return (
      <div style={getThemeStyles()}>
        <div style={{ textAlign: 'center', padding: '1rem' }}>
          <div>Loading RSVP widget...</div>
        </div>
      </div>
    );
  }

  // Render error state
  if (error && !meetingData) {
    return (
      <div style={getThemeStyles()}>
        <div style={{ color: '#dc3545', textAlign: 'center', padding: '1rem' }}>
          {error}
        </div>
      </div>
    );
  }

  // Render guest form for WordPress users
  if (guestMode && !user && showGuestForm) {
    return (
      <div style={getThemeStyles()}>
        <h4 style={{ margin: '0 0 1rem 0', fontSize: '1.1rem' }}>RSVP to {meetingData?.title}</h4>
        <div style={{ marginBottom: '1rem' }}>
          <input
            type="text"
            placeholder="Your name"
            value={guestInfo.name}
            onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              marginBottom: '0.5rem',
              fontSize: '0.875rem'
            }}
          />
          <input
            type="email"
            placeholder="Your email"
            value={guestInfo.email}
            onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })}
            style={{
              width: '100%',
              padding: '0.5rem',
              border: '1px solid #ddd',
              borderRadius: '4px',
              fontSize: '0.875rem'
            }}
          />
        </div>
        {error && (
          <div style={{ color: '#dc3545', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            {error}
          </div>
        )}
        <button
          onClick={handleGuestAuth}
          disabled={loading}
          style={{
            backgroundColor: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            padding: '0.5rem 1rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontSize: '0.875rem',
            marginRight: '0.5rem'
          }}
        >
          {loading ? 'Setting up...' : 'Continue'}
        </button>
        <button
          onClick={() => setShowGuestForm(false)}
          style={{
            backgroundColor: 'transparent',
            color: '#6c757d',
            border: '1px solid #6c757d',
            borderRadius: '4px',
            padding: '0.5rem 1rem',
            cursor: 'pointer',
            fontSize: '0.875rem'
          }}
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div style={getThemeStyles()}>
      {/* Event details */}
      {showEventDetails && meetingData && (
        <div style={{ marginBottom: '1rem' }}>
          <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', fontWeight: '600' }}>
            {meetingData.title}
          </h4>
          {meetingData.date && (
            <div style={{ fontSize: '0.875rem', color: '#6c757d', marginBottom: '0.25rem' }}>
              📅 {meetingData.date} {meetingData.time && `at ${meetingData.time}`}
            </div>
          )}
          {meetingData.location && (
            <div style={{ fontSize: '0.875rem', color: '#6c757d' }}>
              📍 {meetingData.location}
            </div>
          )}
        </div>
      )}

      {/* RSVP Status Display */}
      {currentStatus && (
        <div style={{ 
          backgroundColor: '#f8f9fa', 
          padding: '0.5rem', 
          borderRadius: '4px', 
          marginBottom: '1rem',
          fontSize: '0.875rem'
        }}>
          Your RSVP: <strong>{rsvpOptions.find(opt => opt.value === currentStatus)?.label}</strong>
        </div>
      )}

      {/* RSVP Buttons */}
      {user ? (
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>
              RSVP Status:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
              {rsvpOptions.map(option => (
                <button
                  key={option.value}
                  onClick={() => updateRSVP(option.value)}
                  disabled={updating}
                  style={getButtonStyle(option, currentStatus === option.value)}
                >
                  <span>{option.emoji}</span>
                  <span>{option.label}</span>
                </button>
              ))}
              {currentStatus && (
                <button
                  onClick={() => updateRSVP(null)}
                  disabled={updating}
                  style={{
                    backgroundColor: 'transparent',
                    color: '#6c757d',
                    border: '1px solid #6c757d',
                    borderRadius: '4px',
                    padding: '0.5rem 0.75rem',
                    margin: '0.25rem',
                    cursor: updating ? 'not-allowed' : 'pointer',
                    opacity: updating ? 0.7 : 1,
                    fontSize: '0.875rem'
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {updating && (
            <div style={{ fontSize: '0.875rem', color: '#6c757d', textAlign: 'center' }}>
              Updating RSVP...
            </div>
          )}

          {error && (
            <div style={{ color: '#dc3545', fontSize: '0.875rem', marginTop: '0.5rem' }}>
              {error}
            </div>
          )}
        </div>
      ) : (
        /* Guest RSVP prompt */
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={() => setShowGuestForm(true)}
            style={{
              backgroundColor: '#007bff',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              padding: '0.75rem 1.5rem',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500'
            }}
          >
            RSVP for This Event
          </button>
        </div>
      )}

      {/* RSVP Stats */}
      {showStats && stats.total > 0 && (
        <div style={{ 
          marginTop: '1rem', 
          paddingTop: '1rem', 
          borderTop: '1px solid #dee2e6',
          fontSize: '0.875rem',
          color: '#6c757d'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>✅ {stats.attending} Going</span>
            <span>🤔 {stats.interested} Interested</span>
            <span>❌ {stats.not_attending} Can't Go</span>
          </div>
          <div style={{ textAlign: 'center', marginTop: '0.25rem' }}>
            Total responses: {stats.total}
          </div>
        </div>
      )}
    </div>
  );
};

export default WordPressRSVPWidget;
