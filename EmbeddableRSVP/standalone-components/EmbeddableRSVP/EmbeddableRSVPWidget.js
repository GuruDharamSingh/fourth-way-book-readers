import React, { useState, useEffect, useCallback, useMemo } from 'react';

/**
 * Standalone RSVP Widget - Launch Ready
 * Works independently with Firebase, allows WordPress integration
 * Can handle missing context gracefully with manual data entry
 */
const EmbeddableRSVPWidget = ({ 
  // Core identification - flexible for different sources
  eventId,
  meetingId = null,
  firebaseMeetingId = null, // WordPress can pass Firebase meeting ID directly
  
  // Manual data override (when WordPress doesn't provide context)
  eventTitle = null,
  eventDate = null,
  eventTime = null,
  eventLocation = null,
  eventDescription = null,
  
  // Integration options
  firebaseConfig = {
    apiKey: "AIzaSyCDDAhiIzuhswSowJJyrSkivcJZRSSjNXQ",
    authDomain: "meetingcardapp.firebaseapp.com", 
    projectId: "meetingcardapp",
    storageBucket: "meetingcardapp.firebasestorage.app",
    messagingSenderId: "1014603944277",
    appId: "1:1014603944277:web:1557bff16ab33658e61fdc"
  },
  
  // WordPress context detection (optional)
  useWordPressContext = false,
  wpPostId = null,
  wpUserId = null,
  wpUserEmail = null,
  wpUserName = null,
  
  // Guest information
  guestEmail = null,
  guestName = null,
  requireAuth = false,
  
  // Display options
  showGuestCount = true,
  theme = {},
  onRSVPChange = null
}) => {
  // Core widget state - minimal for performance
  const [rsvpStatus, setRsvpStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [firebaseApp, setFirebaseApp] = useState(null);
  
  // Consolidated user data
  const [userData, setUserData] = useState({
    email: guestEmail || wpUserEmail || '',
    name: guestName || wpUserName || ''
  });
  
  // RSVP counts (only if showGuestCount is enabled)
  const [counts, setCounts] = useState(
    showGuestCount ? { attending: 0, interested: 0, not_attending: 0 } : null
  );
  
  // Resolved meeting ID
  const meetingId = useMemo(() => 
    firebaseMeetingId || currentMeetingId || `widget-${Date.now()}`
  , [firebaseMeetingId, currentMeetingId]);
  
  // Event data - only store if we need to display it
  const eventInfo = useMemo(() => ({
    title: eventTitle || 'Event',
    date: eventDate,
    time: eventTime,
    location: eventLocation
  }), [eventTitle, eventDate, eventTime, eventLocation]);

  // Initialize Firebase if config is provided
  const initializeFirebase = useCallback(async () => {
    if (!firebaseConfig || firebaseApp) return firebaseApp;
    
    try {
      const { initializeApp } = await import('firebase/app');
      const { getFirestore } = await import('firebase/firestore');
      
      const app = initializeApp(firebaseConfig);
      setFirebaseApp(app);
      
      return app;
    } catch (error) {
      console.error('Firebase initialization failed:', error);
      setError('Failed to connect to Firebase');
      return null;
    }
  }, [firebaseConfig, firebaseApp]);

  // WordPress context detection - simplified
  const getWordPressData = useCallback(() => {
    if (!useWordPressContext) return null;
    
    const wpData = {
      meetingId: window.wp_firebase_meeting_id || firebaseMeetingId || wpPostId,
      userEmail: wpUserEmail || window.wp_user_email,
      userName: wpUserName || window.wp_user_name,
      eventTitle: eventTitle || window.wp_post_title || document.title
    };
    
    // Update user data if available
    if (wpData.userEmail && !userData.email) {
      setUserData(prev => ({
        ...prev,
        email: wpData.userEmail,
        name: wpData.userName || prev.name
      }));
    }
    
    return wpData;
  }, [useWordPressContext, firebaseMeetingId, wpPostId, wpUserEmail, wpUserName, eventTitle, userData.email]);

  // Status mapping between component and Firebase Function formats
  const mapStatusToFirebase = (status) => {
    const statusMap = {
      'attending': 'yes',
      'interested': 'maybe',
      'not_attending': 'no'
    };
    return statusMap[status] || status;
  };

  // Load RSVP data and set up real-time updates
  const setupRSVPListener = useCallback(async () => {
    const app = await initializeFirebase();
    if (!app || !meetingId) return null;
    
    setIsLoading(true);
    
    try {
      const { getFirestore, collection, query, where, onSnapshot } = await import('firebase/firestore');
      const db = getFirestore(app);
      
      const rsvpsRef = collection(db, 'rsvps');
      const rsvpQuery = query(rsvpsRef, where('meetingId', '==', meetingId));
      
      const unsubscribe = onSnapshot(rsvpQuery, (snapshot) => {
        const localCounts = showGuestCount ? { attending: 0, interested: 0, not_attending: 0 } : null;
        let userStatus = '';
        
        snapshot.forEach((doc) => {
          const rsvpData = doc.data();
          
          // Check if this is current user's RSVP
          if (rsvpData.userEmail === userData.email) {
            userStatus = rsvpData.status === 'yes' ? 'attending' : 
                        rsvpData.status === 'maybe' ? 'interested' : 
                        rsvpData.status === 'no' ? 'not_attending' : '';
          }
          
          // Count RSVPs if needed
          if (localCounts) {
            if (rsvpData.status === 'yes') localCounts.attending++;
            else if (rsvpData.status === 'maybe') localCounts.interested++;
            else if (rsvpData.status === 'no') localCounts.not_attending++;
          }
        });
        
        setRsvpStatus(userStatus);
        if (localCounts) setCounts(localCounts);
      });
      
      return unsubscribe;
    } catch (error) {
      console.error('Failed to load RSVP data:', error);
      setError('Failed to connect to event data');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [initializeFirebase, meetingId, userData.email, showGuestCount]);

  // Initialize widget
  useEffect(() => {
    const initialize = async () => {
      // Get WordPress data if enabled
      getWordPressData();
      
      // Set up Firebase listener
      const unsubscribe = await setupRSVPListener();
      
      // Cleanup on unmount
      return () => {
        if (typeof unsubscribe === 'function') {
          unsubscribe();
        }
      };
    };
    
    initialize();
  }, [getWordPressData, setupRSVPListener]);

  // Handle RSVP submission - simplified
  const handleRSVP = useCallback(async (status) => {
    // Show form if user info missing
    if (!userData.email || !userData.name) {
      setShowForm(true);
      return;
    }
    
    setIsLoading(true);
    setError(null);

    try {
      const app = await initializeFirebase();
      if (!app || !meetingId) throw new Error('Configuration missing');
      
      const { getFirestore, collection, addDoc, serverTimestamp } = await import('firebase/firestore');
      const db = getFirestore(app);
      
      // Submit RSVP with SendGrid-compatible format
      await addDoc(collection(db, 'rsvps'), {
        meetingId,
        userEmail: userData.email,
        userName: userData.name,
        status: mapStatusToFirebase(status),
        meetingTitle: eventInfo.title,
        timestamp: serverTimestamp(),
        source: 'widget'
      });
      
      setRsvpStatus(status);
      setShowForm(false);
      
      // Callback to parent
      if (onRSVPChange) onRSVPChange(status, userData);
      
    } catch (error) {
      console.error('RSVP failed:', error);
      setError(`Failed to submit RSVP: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [userData, meetingId, eventInfo.title, initializeFirebase, mapStatusToFirebase, onRSVPChange]);

  // Widget styling - minimal and clean
  const widgetStyles = {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    maxWidth: '320px',
    border: '1px solid #e1e4e8',
    borderRadius: '6px',
    backgroundColor: '#fff',
    padding: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    fontSize: '14px',
    lineHeight: '1.4',
    ...theme
  };

  const buttonStyle = (variant, isActive = false) => {
    const colors = {
      attending: { bg: '#28a745', border: '#28a745' },
      interested: { bg: '#ffc107', border: '#ffc107' },
      not_attending: { bg: '#dc3545', border: '#dc3545' }
    };
    
    const color = colors[variant] || colors.attending;
    
    return {
      padding: '8px 12px',
      margin: '4px',
      border: `1px solid ${color.border}`,
      borderRadius: '4px',
      backgroundColor: isActive ? color.bg : 'transparent',
      color: isActive ? '#fff' : color.bg,
      cursor: isLoading ? 'not-allowed' : 'pointer',
      fontSize: '13px',
      fontWeight: '500',
      opacity: isLoading ? 0.6 : 1,
      transition: 'all 0.15s ease',
      flex: '1',
      textAlign: 'center',
      border: 'none',
      outline: 'none'
    };
  };

  // Simple user form component
  const UserForm = () => (
    <div style={{ 
      padding: '12px', 
      backgroundColor: '#f6f8fa', 
      borderRadius: '4px',
      marginBottom: '12px'
    }}>
      <input
        type="text"
        placeholder="Your name"
        value={userData.name}
        onChange={(e) => setUserData({...userData, name: e.target.value})}
        style={{
          width: '100%',
          padding: '8px',
          margin: '4px 0',
          border: '1px solid #d1d5da',
          borderRadius: '4px',
          fontSize: '14px',
          boxSizing: 'border-box'
        }}
      />
      <input
        type="email"
        placeholder="Your email"
        value={userData.email}
        onChange={(e) => setUserData({...userData, email: e.target.value})}
        style={{
          width: '100%',
          padding: '8px',
          margin: '4px 0',
          border: '1px solid #d1d5da',
          borderRadius: '4px',
          fontSize: '14px',
          boxSizing: 'border-box'
        }}
      />
      <button
        onClick={() => setShowForm(false)}
        disabled={!userData.name || !userData.email}
        style={{
          width: '100%',
          padding: '8px',
          marginTop: '8px',
          backgroundColor: '#0366d6',
          color: '#fff',
          border: 'none',
          borderRadius: '4px',
          fontSize: '14px',
          cursor: (!userData.name || !userData.email) ? 'not-allowed' : 'pointer',
          opacity: (!userData.name || !userData.email) ? 0.6 : 1
        }}
      >
        Save
      </button>
    </div>
  );

  return (
    <div style={widgetStyles}>
      {/* Event Title - Simple */}
      {eventInfo.title && eventInfo.title !== 'Event' && (
        <h4 style={{ margin: '0 0 12px 0', fontSize: '16px', fontWeight: '600', color: '#24292e' }}>
          {eventInfo.title}
        </h4>
      )}

      {/* User Form */}
      {showForm && <UserForm />}

      {/* RSVP Buttons */}
      <div style={{ marginBottom: '12px' }}>
        {showGuestCount && counts && (
          <div style={{ 
            fontSize: '12px', 
            color: '#586069', 
            marginBottom: '8px',
            textAlign: 'center'
          }}>
            {counts.attending} going • {counts.interested} interested
          </div>
        )}
        
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            onClick={() => handleRSVP('attending')}
            disabled={isLoading}
            style={buttonStyle('attending', rsvpStatus === 'attending')}
          >
            ✓ Going
          </button>
          
          <button
            onClick={() => handleRSVP('interested')}
            disabled={isLoading}
            style={buttonStyle('interested', rsvpStatus === 'interested')}
          >
            ? Maybe
          </button>
          
          <button
            onClick={() => handleRSVP('not_attending')}
            disabled={isLoading}
            style={buttonStyle('not_attending', rsvpStatus === 'not_attending')}
          >
            ✗ No
          </button>
        </div>

        {/* Clear RSVP */}
        {rsvpStatus && (
          <div style={{ textAlign: 'center', marginTop: '8px' }}>
            <button
              onClick={() => setRsvpStatus('')}
              style={{
                fontSize: '11px',
                color: '#586069',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                textDecoration: 'underline'
              }}
            >
              Clear my RSVP
            </button>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          padding: '8px',
          backgroundColor: '#ffeef0',
          color: '#86181d',
          border: '1px solid #f97583',
          borderRadius: '4px',
          fontSize: '12px',
          marginBottom: '8px'
        }}>
          {error}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div style={{
          textAlign: 'center',
          color: '#586069',
          fontSize: '12px',
          padding: '8px'
        }}>
          Updating...
        </div>
      )}

      {/* Branding */}
      <div style={{
        textAlign: 'center',
        marginTop: '12px',
        paddingTop: '8px',
        borderTop: '1px solid #e1e4e8',
        fontSize: '10px',
        color: '#959da5'
      }}>
        Powered by Elkdonis Arts
      </div>
    </div>
  );
};

export default EmbeddableRSVPWidget;
