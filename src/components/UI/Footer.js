import React from 'react';

const Footer = () => {
  return (
    <div style={{
      background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)',
      padding: '40px 20px',
      borderTop: '2px solid #d4af37',
      color: '#b8b5a6'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <h4 style={{ color: '#d4af37', marginBottom: '1rem', fontFamily: 'serif' }}>
              🕯️ About Our Circle
            </h4>
            <p style={{ lineHeight: '1.6', fontSize: '0.9rem' }}>
              A contemplative space for deep exploration of Gurdjieff's timeless wisdom. 
              We gather weekly to reflect, discuss, and grow in understanding together.
            </p>
          </div>
          
          <div style={{ flex: 1, minWidth: '250px' }}>
            <h4 style={{ color: '#d4af37', marginBottom: '1rem', fontFamily: 'serif' }}>
              📚 Resources
            </h4>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              <li style={{ marginBottom: '8px' }}>
                <a href="#" style={{ color: '#b8b5a6', textDecoration: 'none' }}>
                  📖 Reading Schedule
                </a>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <a href="#" style={{ color: '#b8b5a6', textDecoration: 'none' }}>
                  💡 Study Guides
                </a>
              </li>
              <li style={{ marginBottom: '8px' }}>
                <a href="#" style={{ color: '#b8b5a6', textDecoration: 'none' }}>
                  🎧 Audio Resources
                </a>
              </li>
            </ul>
          </div>
          
          <div style={{ flex: 1, minWidth: '250px' }}>
            <h4 style={{ color: '#d4af37', marginBottom: '1rem', fontFamily: 'serif' }}>
              🤝 Connect
            </h4>
            <p style={{ lineHeight: '1.6', fontSize: '0.9rem', marginBottom: '1rem' }}>
              Join our contemplative community for deeper discussions and shared insights.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <span style={{ fontSize: '1.5rem', cursor: 'pointer' }}>📧</span>
              <span style={{ fontSize: '1.5rem', cursor: 'pointer' }}>💬</span>
              <span style={{ fontSize: '1.5rem', cursor: 'pointer' }}>🌐</span>
            </div>
          </div>
        </div>
        
        <div style={{ 
          textAlign: 'center', 
          marginTop: '2rem', 
          paddingTop: '2rem',
          borderTop: '1px solid rgba(212, 175, 55, 0.2)',
          fontSize: '0.9rem',
          color: '#888'
        }}>
          <p>
            "Man's possibilities are very great. You cannot conceive even a shadow of what man is capable of attaining." 
            - G.I. Gurdjieff
          </p>
          <p style={{ marginTop: '1rem' }}>
            © 2025 Beelzebub's Tales Reading Circle • Made with contemplation and code
          </p>
        </div>
      </div>
    </div>
  );
};

export default Footer;
