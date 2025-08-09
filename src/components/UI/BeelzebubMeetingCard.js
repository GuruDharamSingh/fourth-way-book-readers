import React from 'react';

const BeelzebubMeetingCard = ({ meeting }) => {
  if (!meeting) return null;

  const formatDate = (dateValue) => {
    if (!dateValue) return 'Date TBD';
    
    try {
      // Handle Firestore timestamp or date string
      let date;
      if (dateValue.toDate) {
        date = dateValue.toDate(); // Firestore timestamp
      } else {
        date = new Date(dateValue); // String or Date object
      }
      
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Date TBD';
    }
  };

  const formatTime = (timeValue) => {
    if (!timeValue) return '';
    
    try {
      let date;
      if (timeValue.toDate) {
        date = timeValue.toDate();
      } else {
        date = new Date(timeValue);
      }
      
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      return '';
    }
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      border: '1px solid #d4af37',
      borderRadius: '12px',
      padding: '20px',
      margin: '15px 0',
      color: '#f4f1e8',
      boxShadow: '0 4px 15px rgba(212, 175, 55, 0.1)',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease'
    }}
    onMouseEnter={(e) => {
      e.target.style.transform = 'translateY(-2px)';
      e.target.style.boxShadow = '0 8px 25px rgba(212, 175, 55, 0.2)';
    }}
    onMouseLeave={(e) => {
      e.target.style.transform = 'translateY(0)';
      e.target.style.boxShadow = '0 4px 15px rgba(212, 175, 55, 0.1)';
    }}
    >
      {/* Meeting Title */}
      <h3 style={{
        color: '#d4af37',
        fontSize: '1.4rem',
        marginBottom: '10px',
        fontFamily: 'Cinzel, "Times New Roman", serif',
        fontWeight: '600'
      }}>
        📚 {meeting.title || 'Reading Circle Meeting'}
      </h3>

      {/* Date and Time */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '15px',
        fontSize: '0.95rem',
        color: '#c4c1b2'
      }}>
        <div>
          <strong style={{ color: '#d4af37' }}>📅 Date:</strong> {formatDate(meeting.date)}
        </div>
        {meeting.time && (
          <div>
            <strong style={{ color: '#d4af37' }}>🕐 Time:</strong> {formatTime(meeting.time)}
          </div>
        )}
      </div>

      {/* Description */}
      {meeting.description && (
        <p style={{
          color: '#d1d1d1',
          lineHeight: '1.6',
          marginBottom: '15px',
          fontFamily: 'Cinzel, "Times New Roman", serif',
          fontStyle: 'italic'
        }}>
          {meeting.description}
        </p>
      )}

      {/* Location */}
      {meeting.location && (
        <div style={{
          color: '#b8b5a6',
          fontSize: '0.9rem',
          marginBottom: '10px'
        }}>
          <strong style={{ color: '#d4af37' }}>📍 Location:</strong> {meeting.location}
        </div>
      )}

      {/* RSVP Count */}
      {meeting.rsvps && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '10px',
          borderTop: '1px solid rgba(212, 175, 55, 0.2)',
          fontSize: '0.9rem',
          color: '#b8b5a6'
        }}>
          <span>
            👥 {Object.keys(meeting.rsvps).length} members responded
          </span>
          <div style={{
            background: 'rgba(212, 175, 55, 0.1)',
            padding: '4px 8px',
            borderRadius: '4px',
            color: '#d4af37',
            fontSize: '0.8rem'
          }}>
            Contemplative Circle
          </div>
        </div>
      )}
    </div>
  );
};

export default BeelzebubMeetingCard;
