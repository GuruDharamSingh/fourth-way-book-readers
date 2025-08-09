import React, { useState } from 'react';
// import { firestoreService } from '../services/firestoreService'; // Will be enabled when Firestore is ready

const MeetingCard = ({ meeting, user, onRSVP }) => {
  const [isRSVPing, setIsRSVPing] = useState(false);
  
  // Format date for display
  const formatDate = (date) => {
    if (!date) return 'TBD';
    
    // Handle Firestore timestamp
    const dateObj = date.toDate ? date.toDate() : new Date(date);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get user's current RSVP status
  const getUserRSVP = () => {
    if (!user?.uid) return null;
    
    const userId = user.uid;
    if (meeting.attendees?.includes(userId)) return 'attendees';
    if (meeting.interested?.includes(userId)) return 'interested';
    if (meeting.notAttending?.includes(userId)) return 'notAttending';
    return null;
  };

  const handleRSVP = async (rsvpType) => {
    if (!user?.uid || isRSVPing) return;
    
    setIsRSVPing(true);
    try {
      const currentRSVP = getUserRSVP();
      // TODO: Re-enable when firestoreService is ready
      // await firestoreService.rsvpToMeeting(meeting.id, user.uid, rsvpType, currentRSVP);
      console.log('RSVP would be saved:', { meetingId: meeting.id, userId: user.uid, rsvpType, currentRSVP });
      if (onRSVP) onRSVP(meeting.id, rsvpType);
    } catch (error) {
      console.error('RSVP error:', error);
    } finally {
      setIsRSVPing(false);
    }
  };

  const currentRSVP = getUserRSVP();
  const attendeeCount = meeting.attendees?.length || 0;
  const interestedCount = meeting.interested?.length || 0;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      border: '1px solid #d4af37',
      borderRadius: '15px',
      padding: '25px',
      marginBottom: '20px',
      color: '#f4f1e8',
      boxShadow: '0 4px 15px rgba(212, 175, 55, 0.1)',
      transition: 'transform 0.2s ease',
      cursor: 'default'
    }}>
      {/* Meeting Header */}
      <div style={{ marginBottom: '20px' }}>
        <h3 style={{ 
          color: '#d4af37', 
          fontSize: '1.4rem',
          marginBottom: '8px',
          fontFamily: 'Cinzel, "Times New Roman", serif',
          fontWeight: '600'
        }}>
          {meeting.title || 'Beelzebub\'s Tales Reading Circle'}
        </h3>
        
        <div style={{ 
          fontSize: '1rem',
          color: '#b8b5a6',
          marginBottom: '10px',
          fontFamily: 'Cinzel, serif'
        }}>
          📅 {formatDate(meeting.date)}
        </div>

        {meeting.location && (
          <div style={{ 
            fontSize: '0.95rem',
            color: '#c4c1b2',
            marginBottom: '10px'
          }}>
            📍 {meeting.location}
          </div>
        )}
      </div>

      {/* Meeting Description */}
      {meeting.description && (
        <div style={{
          marginBottom: '20px',
          lineHeight: '1.6',
          color: '#d1d1d1',
          fontFamily: 'Cinzel, serif',
          fontSize: '0.95rem'
        }}>
          {meeting.description}
        </div>
      )}

      {/* Chapter Info */}
      {meeting.chapter && (
        <div style={{
          background: 'rgba(212, 175, 55, 0.1)',
          border: '1px solid rgba(212, 175, 55, 0.3)',
          borderRadius: '8px',
          padding: '15px',
          marginBottom: '20px'
        }}>
          <div style={{ 
            fontSize: '1rem',
            color: '#d4af37',
            fontWeight: 'bold',
            marginBottom: '5px'
          }}>
            📖 This Week's Reading:
          </div>
          <div style={{ color: '#f4f1e8' }}>
            {meeting.chapter}
          </div>
          {meeting.pages && (
            <div style={{ color: '#b8b5a6', fontSize: '0.9rem', marginTop: '5px' }}>
              {meeting.pages}
            </div>
          )}
        </div>
      )}

      {/* RSVP Section */}
      <div style={{
        borderTop: '1px solid rgba(212, 175, 55, 0.2)',
        paddingTop: '20px',
        marginTop: '20px'
      }}>
        {/* Attendance Counts */}
        <div style={{
          display: 'flex',
          gap: '20px',
          marginBottom: '15px',
          fontSize: '0.9rem',
          color: '#b8b5a6'
        }}>
          <span>✅ {attendeeCount} Attending</span>
          <span>🤔 {interestedCount} Interested</span>
        </div>

        {/* RSVP Buttons */}
        {user ? (
          <div style={{
            display: 'flex',
            gap: '10px',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={() => handleRSVP('attendees')}
              disabled={isRSVPing}
              style={{
                background: currentRSVP === 'attendees' 
                  ? 'linear-gradient(45deg, #8b6914, #d4af37)' 
                  : 'transparent',
                border: '2px solid #d4af37',
                color: currentRSVP === 'attendees' ? '#1a1a2e' : '#d4af37',
                padding: '8px 16px',
                borderRadius: '20px',
                cursor: isRSVPing ? 'wait' : 'pointer',
                fontSize: '0.9rem',
                fontWeight: '600',
                fontFamily: 'Cinzel, serif'
              }}
            >
              ✅ Attending
            </button>
            
            <button
              onClick={() => handleRSVP('interested')}
              disabled={isRSVPing}
              style={{
                background: currentRSVP === 'interested' 
                  ? 'linear-gradient(45deg, #8b6914, #d4af37)' 
                  : 'transparent',
                border: '2px solid #d4af37',
                color: currentRSVP === 'interested' ? '#1a1a2e' : '#d4af37',
                padding: '8px 16px',
                borderRadius: '20px',
                cursor: isRSVPing ? 'wait' : 'pointer',
                fontSize: '0.9rem',
                fontWeight: '600',
                fontFamily: 'Cinzel, serif'
              }}
            >
              🤔 Maybe
            </button>
            
            <button
              onClick={() => handleRSVP('notAttending')}
              disabled={isRSVPing}
              style={{
                background: currentRSVP === 'notAttending' 
                  ? 'linear-gradient(45deg, #8b4513, #a0522d)' 
                  : 'transparent',
                border: '2px solid #8b4513',
                color: currentRSVP === 'notAttending' ? '#f4f1e8' : '#8b4513',
                padding: '8px 16px',
                borderRadius: '20px',
                cursor: isRSVPing ? 'wait' : 'pointer',
                fontSize: '0.9rem',
                fontWeight: '600',
                fontFamily: 'Cinzel, serif'
              }}
            >
              ❌ Can't Make It
            </button>
          </div>
        ) : (
          <div style={{
            color: '#b8b5a6',
            fontStyle: 'italic',
            textAlign: 'center',
            padding: '10px'
          }}>
            Sign in to RSVP for this contemplative gathering
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingCard;
