import React from 'react';

const MeetingsSection = () => {
  return (
    <section style={{
      padding: '40px 20px',
      backgroundColor: '#1a1a1a',
      minHeight: '200px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'Cinzel, serif',
          fontSize: '2.5rem',
          color: '#d4af37',
          textAlign: 'center',
          marginBottom: '40px',
          textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
        }}>
          Upcoming Gatherings
        </h2>
        
        <p style={{
          textAlign: 'center',
          color: '#888',
          fontSize: '1.1rem',
          fontStyle: 'italic'
        }}>
          Meeting information coming soon...
        </p>
      </div>
    </section>
  );
};

export default MeetingSection;