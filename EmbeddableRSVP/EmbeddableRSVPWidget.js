import React, { useState, useEffect } from 'react';

/**
 * Standalone RSVP Widget - Can be embedded anywhere
 * Designed for WordPress embedding and other external sites
 */
const EmbeddableRSVPWidget = ({ 
  eventId,
  apiUrl = '/api',
  guestEmail = null,
  guestName = null,
  showEventDetails = true,
  showGuestCount = true,
  theme = {},
  onRSVPChange = null,
  requireAuth = false
}) => {
  // State management
  const [rsvpStatus, setRsvpStatus] = useState([]);
  const [eventData, setEventData] = useState(null);
  const [guestInfo, setGuestInfo] = useState({
    email: guestEmail || '',
    name: guestName || ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [rsvpCounts, setRsvpCounts] = useState({
    attending: 0,
    maybe: 0,
    not_attending: 0
  });

  // Theme configuration
  const defaultTheme = {
    primaryColor: '#007bff',
    successColor: '#28a745',
    warningColor: '#ffc107',
    dangerColor: '#dc3545',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '14px'
  };
  const widgetTheme = { ...defaultTheme, ...theme };

  // Load event data and current RSVP status
  useEffect(() => {
    loadEventData();
    if (guestInfo.email || !requireAuth) {
      loadCurrentRSVP();
    }
  }, [eventId, guestInfo.email]);

  const loadEventData = async () => {
    try {
      const response = await fetch(`${apiUrl}/event/${eventId}`);
      if (response.ok) {
        const data = await response.json();
        setEventData(data);
      }
    } catch (err) {
      console.error('Failed to load event data:', err);
    }
  };

  const loadCurrentRSVP = async () => {
    if (!guestInfo.email && requireAuth) return;
    
    try {
      const params = new URLSearchParams({
        eventId,
        email: guestInfo.email || 'anonymous',
        name: guestInfo.name || 'Guest'
      });
      
      const response = await fetch(`${apiUrl}/rsvp?${params}`);
      if (response.ok) {
        const data = await response.json();
        setRsvpStatus(data.status ? [data.status] : []);
        if (data.counts && showGuestCount) {
          setRsvpCounts(data.counts);
        }
      }
    } catch (err) {
      console.error('Failed to load RSVP status:', err);
    }
  };

  const handleRSVPSubmit = async (status) => {
    if (requireAuth && (!guestInfo.email || !guestInfo.name)) {
      setShowGuestForm(true);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiUrl}/rsvp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId,
          status: status,
          email: guestInfo.email || 'anonymous',
          name: guestInfo.name || 'Guest',
          timestamp: new Date().toISOString()
        })
      });

      if (response.ok) {
        const data = await response.json();
        setRsvpStatus([status]);
        if (data.counts && showGuestCount) {
          setRsvpCounts(data.counts);
        }
        setShowGuestForm(false);
        
        // Call parent callback if provided
        if (onRSVPChange) {
          onRSVPChange(status, guestInfo);
        }
      } else {
        throw new Error('Failed to submit RSVP');
      }
    } catch (err) {
      setError('Failed to submit RSVP. Please try again.');
      console.error('RSVP submission error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const clearRSVP = () => {
    handleRSVPSubmit(null);
  };

  // Widget styles
  const widgetStyles = {
    fontFamily: widgetTheme.fontFamily,
    fontSize: widgetTheme.fontSize,
    maxWidth: '100%',
    border: `1px solid #dee2e6`,
    borderRadius: widgetTheme.borderRadius,
    backgroundColor: '#fff',
    padding: '1rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  };

  const buttonStyles = (variant, isActive = false) => ({
    padding: '0.375rem 0.75rem',
    margin: '0 0.25rem',
    border: `1px solid ${widgetTheme[variant + 'Color']}`,
    borderRadius: widgetTheme.borderRadius,
    backgroundColor: isActive ? widgetTheme[variant + 'Color'] : 'transparent',
    color: isActive ? '#fff' : widgetTheme[variant + 'Color'],
    cursor: isLoading ? 'not-allowed' : 'pointer',
    fontSize: '0.875rem',
    fontWeight: '500',
    opacity: isLoading ? 0.6 : 1,
    transition: 'all 0.2s ease'
  });

  return (
    <div style={widgetStyles}>
      {/* Event Details */}
      {showEventDetails && eventData && (
        <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid #dee2e6' }}>
          <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem' }}>
            {eventData.title}
          </h4>
          {eventData.date && (
            <div style={{ fontSize: '0.875rem', color: '#6c757d' }}>
              📅 {new Date(eventData.date).toLocaleDateString()}
              {eventData.time && ` • 🕐 ${eventData.time}`}
            </div>
          )}
          {eventData.location && (
            <div style={{ fontSize: '0.875rem', color: '#6c757d', marginTop: '0.25rem' }}>
              📍 {eventData.location}
            </div>
          )}
        </div>
      )}

      {/* Guest Information Form */}
      {showGuestForm && (
        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: widgetTheme.backgroundColor, borderRadius: widgetTheme.borderRadius }}>
          <h5 style={{ margin: '0 0 0.75rem 0', fontSize: '1rem' }}>Your Information</h5>
          <div style={{ marginBottom: '0.75rem' }}>
            <input
              type="text"
              placeholder="Your Name"
              value={guestInfo.name}
              onChange={(e) => setGuestInfo({...guestInfo, name: e.target.value})}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ced4da',
                borderRadius: widgetTheme.borderRadius,
                fontSize: '0.875rem'
              }}
            />
          </div>
          <div style={{ marginBottom: '0.75rem' }}>
            <input
              type="email"
              placeholder="Your Email"
              value={guestInfo.email}
              onChange={(e) => setGuestInfo({...guestInfo, email: e.target.value})}
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid #ced4da',
                borderRadius: widgetTheme.borderRadius,
                fontSize: '0.875rem'
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setShowGuestForm(false)}
              style={{
                ...buttonStyles('primary'),
                backgroundColor: '#6c757d',
                borderColor: '#6c757d',
                color: '#fff'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* RSVP Status */}
      <div style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <span style={{ fontWeight: '600', fontSize: '0.875rem', color: '#495057' }}>
            RSVP Status:
          </span>
          {showGuestCount && (
            <small style={{ color: '#6c757d' }}>
              {rsvpCounts.attending} going • {rsvpCounts.maybe} maybe
            </small>
          )}
        </div>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button
            onClick={() => handleRSVPSubmit('attending')}
            disabled={isLoading}
            style={buttonStyles('success', rsvpStatus.includes('attending'))}
            title="I'm planning to attend"
          >
            ✓ Going
          </button>
          
          <button
            onClick={() => handleRSVPSubmit('maybe')}
            disabled={isLoading}
            style={buttonStyles('warning', rsvpStatus.includes('maybe'))}
            title="I'm interested but not sure yet"
          >
            ? Maybe
          </button>
          
          <button
            onClick={() => handleRSVPSubmit('not_attending')}
            disabled={isLoading}
            style={buttonStyles('danger', rsvpStatus.includes('not_attending'))}
            title="I won't be able to attend"
          >
            ✗ Can't Go
          </button>

          {rsvpStatus.length > 0 && (
            <button
              onClick={clearRSVP}
              disabled={isLoading}
              style={{
                ...buttonStyles('primary'),
                backgroundColor: 'transparent',
                borderColor: '#6c757d',
                color: '#6c757d'
              }}
              title="Clear my RSVP"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{
          padding: '0.75rem',
          backgroundColor: '#f8d7da',
          color: '#721c24',
          border: '1px solid #f5c6cb',
          borderRadius: widgetTheme.borderRadius,
          fontSize: '0.875rem',
          marginTop: '1rem'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div style={{
          textAlign: 'center',
          padding: '0.75rem',
          color: '#6c757d',
          fontSize: '0.875rem'
        }}>
          Updating RSVP...
        </div>
      )}

      {/* Powered By */}
      <div style={{
        textAlign: 'center',
        marginTop: '1rem',
        paddingTop: '0.75rem',
        borderTop: '1px solid #dee2e6',
        fontSize: '0.75rem',
        color: '#6c757d'
      }}>
        Powered by <strong>Elkdonis Arts RSVP</strong>
      </div>
    </div>
  );
};

export default EmbeddableRSVPWidget;
