import React, { useState, useEffect } from 'react';
import beelzebubImage from '../../beelzebub-hero.png';

const Hero = () => {
  // Simple mobile detection
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  return (
    <div style={{
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f1419 100%)',
      minHeight: isMobile ? '70vh' : '60vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      padding: isMobile ? '20px 10px' : '0 20px'
    }}>
      
      {/* Beelzebub Image Background */}
      <div style={{
        position: 'absolute',
        top: '0',
        left: isMobile ? '-50%' : '-25%',
        width: isMobile ? '200%' : '120%',
        height: '100%',
        backgroundImage: `url(${beelzebubImage})`,
        backgroundSize: isMobile ? 'cover' : 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: isMobile ? 'center center' : 'left top',
        opacity: isMobile ? '0.2' : '0.4',
        filter: 'contrast(1.3) brightness(0.7)'
      }} />
      
      {/* Candle glow effect */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: isMobile ? '200px' : '300px',
        height: isMobile ? '200px' : '300px',
        background: 'radial-gradient(circle, rgba(255,223,186,0.3) 0%, rgba(255,165,0,0.1) 40%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(40px)'
      }} />
      
      <div style={{ 
        textAlign: 'center', 
        zIndex: 2, 
        color: '#f4f1e8', 
        position: 'relative',
        maxWidth: isMobile ? '90%' : '100%',
        padding: isMobile ? '0 10px' : '0'
      }}>
        <h1 style={{ 
          fontSize: isMobile ? '2.5rem' : '4.2rem', 
          marginBottom: '0.8rem',
          textShadow: '3px 3px 6px rgba(0,0,0,0.8)',
          fontFamily: 'Cinzel, "Times New Roman", serif',
          fontWeight: '600',
          letterSpacing: isMobile ? '1px' : '3px',
          textTransform: 'uppercase',
          lineHeight: isMobile ? '1.2' : '1.1'
        }}>
          Beelzebub's Tales
        </h1>
        <h2 style={{ 
          fontSize: isMobile ? '1.2rem' : '1.6rem', 
          marginBottom: isMobile ? '1.5rem' : '2.5rem', 
          color: '#d4af37',
          fontStyle: 'italic',
          fontWeight: '400',
          fontFamily: 'Cinzel, "Times New Roman", serif',
          letterSpacing: '1px',
          lineHeight: isMobile ? '1.3' : '1.2'
        }}>
          Weekly Contemplative Reading Circle
        </h2>
        <p style={{ 
          fontSize: isMobile ? '0.95rem' : '1.1rem', 
          maxWidth: isMobile ? '100%' : '650px', 
          margin: isMobile ? '0 auto 1.5rem' : '0 auto 2rem',
          lineHeight: '1.7',
          color: '#c4c1b2',
          fontFamily: 'Cinzel, "Times New Roman", serif',
          fontWeight: '300',
          textAlign: isMobile ? 'left' : 'center'
        }}>
          An cosmic allegory wherein Beelzebub, exiled to our solar system, recounts to his grandson Hassein the peculiar nature of Earth's "three-brained beings" during their voyage through space aboard the ship Karnak. Through tales of humanity's condition and the mysterious organ Kundabuffer, Gurdjieff unveils the esoteric laws governing existence and consciousness.
        </p>
        <button 
          onClick={() => window.location.href = 'https://elkdonis-arts.org/meetings'}
          style={{
          background: 'linear-gradient(45deg, #8b6914, #d4af37)',
          border: '2px solid #d4af37',
          padding: isMobile ? '12px 25px' : '14px 35px',
          fontSize: isMobile ? '0.9rem' : '1rem',
          borderRadius: '3px',
          boxShadow: '0 6px 20px rgba(212, 175, 55, 0.4)',
          color: '#1a1a2e',
          fontWeight: '600',
          cursor: 'pointer',
          fontFamily: 'Cinzel, "Times New Roman", serif',
          letterSpacing: '1px',
          textTransform: 'uppercase',
          width: isMobile ? '100%' : 'auto',
          maxWidth: isMobile ? '280px' : 'none'
        }}>
          Build A Soul
        </button>
      </div>
    </div>
  );
};

export default Hero;
