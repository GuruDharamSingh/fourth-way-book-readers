/**
 * Vanilla JavaScript WordPress RSVP Widget
 * No React dependencies - pure JavaScript for maximum WordPress compatibility
 * Integrates with your Firebase backend and SendGrid email system
 * 
 * Usage in WordPress:
 * <div id="wp-rsvp-widget" 
 *      data-meeting-id="your-meeting-id" 
 *      data-firebase-config='{"apiKey":"your-api-key","authDomain":"..."}'>
 * </div>
 * <script src="path/to/wordpress-rsvp-vanilla.js"></script>
 */

class WordPressRSVPVanilla {
  constructor(container, options = {}) {
    this.container = container;
    this.meetingId = options.meetingId || container.dataset.meetingId;
    this.firebaseConfig = options.firebaseConfig || JSON.parse(container.dataset.firebaseConfig || '{}');
    this.theme = options.theme || 'wordpress';
    this.compact = options.compact !== false;
    this.showStats = options.showStats !== false;
    this.showEventDetails = options.showEventDetails !== false;
    this.guestMode = options.guestMode !== false;
    
    // State
    this.user = null;
    this.currentStatus = null;
    this.rsvps = [];
    this.stats = { attending: 0, interested: 0, not_attending: 0, total: 0 };
    this.meetingData = null;
    this.loading = true;
    this.updating = false;
    this.error = null;
    this.guestInfo = { email: '', name: '' };
    this.showGuestForm = false;
    this.firebase = { app: null, db: null, auth: null };
    this.unsubscribers = [];

    // RSVP options matching your component system
    this.rsvpOptions = [
      { value: 'attending', label: '✓ Going', color: '#28a745', emoji: '✅' },
      { value: 'interested', label: '★ Interested', color: '#ffc107', emoji: '🤔' },
      { value: 'not_attending', label: '✗ Can\'t Go', color: '#dc3545', emoji: '❌' }
    ];

    // Status mapping for SendGrid compatibility (same as your rsvpService)
    this.statusMapping = {
      'attending': 'yes',
      'interested': 'maybe',  // interested = maybe for SendGrid
      'not_attending': 'no'
    };

    this.init();
  }

  async init() {
    try {
      await this.loadFirebaseSDK();
      await this.initializeFirebase();
      this.render();
    } catch (error) {
      console.error('WordPress RSVP Widget initialization failed:', error);
      this.showError('Failed to initialize RSVP widget');
    }
  }

  async loadFirebaseSDK() {
    // Check if Firebase is already loaded
    if (window.firebase) return;

    // Load Firebase SDK dynamically
    const firebaseScript = document.createElement('script');
    firebaseScript.src = 'https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js';
    document.head.appendChild(firebaseScript);

    const firestoreScript = document.createElement('script');
    firestoreScript.src = 'https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore-compat.js';
    document.head.appendChild(firestoreScript);

    const authScript = document.createElement('script');
    authScript.src = 'https://www.gstatic.com/firebasejs/9.0.0/firebase-auth-compat.js';
    document.head.appendChild(authScript);

    // Wait for Firebase to load
    return new Promise((resolve) => {
      const checkFirebase = () => {
        if (window.firebase) {
          resolve();
        } else {
          setTimeout(checkFirebase, 100);
        }
      };
      checkFirebase();
    });
  }

  async initializeFirebase() {
    try {
      this.firebase.app = firebase.initializeApp(this.firebaseConfig, `wp-widget-${Date.now()}`);
      this.firebase.db = firebase.firestore(this.firebase.app);
      this.firebase.auth = firebase.auth(this.firebase.app);

      // Set up auth listener
      this.firebase.auth.onAuthStateChanged((user) => {
        this.user = user;
        this.loading = false;
        this.setupDataSubscriptions();
        this.render();
      });

    } catch (error) {
      console.error('Firebase initialization error:', error);
      this.showError('Firebase connection failed');
    }
  }

  setupDataSubscriptions() {
    if (!this.firebase.db || !this.meetingId) return;

    // Subscribe to meeting data
    const meetingRef = this.firebase.db.collection('meetings').doc(this.meetingId);
    const meetingUnsub = meetingRef.onSnapshot((doc) => {
      if (doc.exists) {
        this.meetingData = { id: doc.id, ...doc.data() };
        this.render();
      } else {
        this.showError('Meeting not found');
      }
    }, (error) => {
      console.error('Error loading meeting:', error);
      this.showError('Failed to load meeting data');
    });
    this.unsubscribers.push(meetingUnsub);

    // Subscribe to RSVPs for stats
    const rsvpsQuery = this.firebase.db.collection('rsvps').where('meetingId', '==', this.meetingId);
    const rsvpsUnsub = rsvpsQuery.onSnapshot((snapshot) => {
      this.rsvps = [];
      snapshot.forEach((doc) => {
        this.rsvps.push({ id: doc.id, ...doc.data() });
      });
      
      // Calculate stats (using Firebase status values: yes, maybe, no)
      this.stats = {
        attending: this.rsvps.filter(r => r.status === 'yes').length,
        interested: this.rsvps.filter(r => r.status === 'maybe').length,
        not_attending: this.rsvps.filter(r => r.status === 'no').length,
        total: this.rsvps.length
      };
      this.render();
    }, (error) => {
      console.error('Error loading RSVPs:', error);
    });
    this.unsubscribers.push(rsvpsUnsub);

    // Subscribe to current user's RSVP
    if (this.user) {
      const userRsvpRef = this.firebase.db.collection('rsvps').doc(`${this.meetingId}_${this.user.uid}`);
      const userRsvpUnsub = userRsvpRef.onSnapshot((doc) => {
        if (doc.exists) {
          const rsvpData = doc.data();
          // Map Firebase status back to component format
          const statusMapping = {
            'yes': 'attending',
            'maybe': 'interested',
            'no': 'not_attending'
          };
          this.currentStatus = statusMapping[rsvpData.status] || rsvpData.status;
        } else {
          this.currentStatus = null;
        }
        this.render();
      });
      this.unsubscribers.push(userRsvpUnsub);
    }
  }

  async handleGuestAuth() {
    if (!this.guestInfo.email || !this.guestInfo.name) {
      this.showError('Please provide your name and email');
      return;
    }

    try {
      this.loading = true;
      this.render();

      // Sign in anonymously
      const userCredential = await this.firebase.auth.signInAnonymously();
      const anonymousUser = userCredential.user;
      
      // Store guest info for SendGrid emails
      await this.firebase.db.collection('users').doc(anonymousUser.uid).set({
        email: this.guestInfo.email,
        displayName: this.guestInfo.name,
        isAnonymous: true,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      // Update user object with guest info
      this.user = {
        ...anonymousUser,
        email: this.guestInfo.email,
        displayName: this.guestInfo.name
      };
      
      this.showGuestForm = false;
      this.error = null;
      this.loading = false;
      this.render();

    } catch (error) {
      console.error('Guest authentication failed:', error);
      this.showError('Failed to authenticate. Please try again.');
      this.loading = false;
    }
  }

  async updateRSVP(newStatus) {
    if (!this.firebase.db || !this.user || !this.meetingId) return;

    this.updating = true;
    this.error = null;
    this.render();

    try {
      const rsvpRef = this.firebase.db.collection('rsvps').doc(`${this.meetingId}_${this.user.uid}`);
      
      // Get existing RSVP data
      const existingDoc = await rsvpRef.get();
      const existingData = existingDoc.exists ? existingDoc.data() : {};

      // Convert component status to Firebase format for SendGrid
      const firebaseStatus = newStatus ? this.statusMapping[newStatus] : '';

      // Build RSVP data with all required fields for SendGrid (matches your rsvpService)
      const rsvpData = {
        ...existingData,
        meetingId: this.meetingId,
        userId: this.user.uid,
        status: firebaseStatus, // 'yes', 'maybe', 'no' for SendGrid
        userEmail: this.user.email || this.guestInfo.email,
        userName: this.user.displayName || this.guestInfo.name || 'Guest',
        userPhoto: this.user.photoURL || null,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        createdAt: existingData.createdAt || firebase.firestore.FieldValue.serverTimestamp(),
        // Add meeting context for SendGrid emails
        meetingTitle: this.meetingData?.title || 'Meeting',
        meetingDate: this.meetingData?.date || null,
        meetingTime: this.meetingData?.time || null,
        meetingLocation: this.meetingData?.location || 'TBD'
      };

      // Save to Firestore (triggers your SendGrid Firebase Function)
      await rsvpRef.set(rsvpData, { merge: true });

      console.log('✅ WordPress vanilla widget RSVP updated with SendGrid integration');

    } catch (error) {
      console.error('❌ WordPress vanilla widget RSVP error:', error);
      this.showError('Failed to update RSVP. Please try again.');
    } finally {
      this.updating = false;
      this.render();
    }
  }

  showError(message) {
    this.error = message;
    this.render();
  }

  getThemeStyles() {
    const baseStyles = {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      maxWidth: '100%',
      border: '1px solid #dee2e6',
      borderRadius: '8px',
      backgroundColor: '#fff',
      padding: '1rem',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      lineHeight: '1.5'
    };

    const themes = {
      default: baseStyles,
      wordpress: {
        ...baseStyles,
        border: '1px solid #c3c4c7',
        borderRadius: '4px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif'
      },
      minimal: {
        ...baseStyles,
        border: 'none',
        boxShadow: 'none',
        padding: '0.5rem'
      }
    };

    return themes[this.theme] || themes.default;
  }

  render() {
    if (this.loading) {
      this.container.innerHTML = `
        <div style="${this.styleObjectToString(this.getThemeStyles())}">
          <div style="text-align: center; padding: 1rem;">
            <div>Loading RSVP widget...</div>
          </div>
        </div>
      `;
      return;
    }

    if (this.error && !this.meetingData) {
      this.container.innerHTML = `
        <div style="${this.styleObjectToString(this.getThemeStyles())}">
          <div style="color: #dc3545; text-align: center; padding: 1rem;">
            ${this.error}
          </div>
        </div>
      `;
      return;
    }

    // Render guest form
    if (this.guestMode && !this.user && this.showGuestForm) {
      this.renderGuestForm();
      return;
    }

    // Render main widget
    this.renderMainWidget();
  }

  renderGuestForm() {
    this.container.innerHTML = `
      <div style="${this.styleObjectToString(this.getThemeStyles())}">
        <h4 style="margin: 0 0 1rem 0; font-size: 1.1rem;">RSVP to ${this.meetingData?.title || 'Event'}</h4>
        <div style="margin-bottom: 1rem;">
          <input type="text" id="guest-name-${this.container.id}" placeholder="Your name" 
                 style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; margin-bottom: 0.5rem; font-size: 0.875rem;" />
          <input type="email" id="guest-email-${this.container.id}" placeholder="Your email" 
                 style="width: 100%; padding: 0.5rem; border: 1px solid #ddd; border-radius: 4px; font-size: 0.875rem;" />
        </div>
        ${this.error ? `<div style="color: #dc3545; font-size: 0.875rem; margin-bottom: 0.5rem;">${this.error}</div>` : ''}
        <button id="guest-submit-${this.container.id}" 
                style="background-color: #007bff; color: #fff; border: none; border-radius: 4px; padding: 0.5rem 1rem; cursor: pointer; font-size: 0.875rem; margin-right: 0.5rem;">
          ${this.loading ? 'Setting up...' : 'Continue'}
        </button>
        <button id="guest-cancel-${this.container.id}" 
                style="background-color: transparent; color: #6c757d; border: 1px solid #6c757d; border-radius: 4px; padding: 0.5rem 1rem; cursor: pointer; font-size: 0.875rem;">
          Cancel
        </button>
      </div>
    `;

    // Add event listeners
    const nameInput = document.getElementById(`guest-name-${this.container.id}`);
    const emailInput = document.getElementById(`guest-email-${this.container.id}`);
    const submitBtn = document.getElementById(`guest-submit-${this.container.id}`);
    const cancelBtn = document.getElementById(`guest-cancel-${this.container.id}`);

    if (nameInput) nameInput.addEventListener('input', (e) => this.guestInfo.name = e.target.value);
    if (emailInput) emailInput.addEventListener('input', (e) => this.guestInfo.email = e.target.value);
    if (submitBtn) submitBtn.addEventListener('click', () => this.handleGuestAuth());
    if (cancelBtn) cancelBtn.addEventListener('click', () => { this.showGuestForm = false; this.render(); });
  }

  renderMainWidget() {
    let html = `<div style="${this.styleObjectToString(this.getThemeStyles())}">`;

    // Event details
    if (this.showEventDetails && this.meetingData) {
      html += `
        <div style="margin-bottom: 1rem;">
          <h4 style="margin: 0 0 0.5rem 0; font-size: 1.1rem; font-weight: 600;">
            ${this.meetingData.title}
          </h4>
          ${this.meetingData.date ? `
            <div style="font-size: 0.875rem; color: #6c757d; margin-bottom: 0.25rem;">
              📅 ${this.meetingData.date} ${this.meetingData.time ? `at ${this.meetingData.time}` : ''}
            </div>
          ` : ''}
          ${this.meetingData.location ? `
            <div style="font-size: 0.875rem; color: #6c757d;">
              📍 ${this.meetingData.location}
            </div>
          ` : ''}
        </div>
      `;
    }

    // Current RSVP status
    if (this.currentStatus) {
      const currentOption = this.rsvpOptions.find(opt => opt.value === this.currentStatus);
      html += `
        <div style="background-color: #f8f9fa; padding: 0.5rem; border-radius: 4px; margin-bottom: 1rem; font-size: 0.875rem;">
          Your RSVP: <strong>${currentOption?.label || this.currentStatus}</strong>
        </div>
      `;
    }

    // RSVP buttons or guest prompt
    if (this.user) {
      html += '<div><div style="font-size: 0.875rem; font-weight: 500; margin-bottom: 0.5rem;">RSVP Status:</div>';
      html += '<div style="display: flex; flex-wrap: wrap; gap: 0.25rem;">';
      
      this.rsvpOptions.forEach(option => {
        const isSelected = this.currentStatus === option.value;
        html += `
          <button data-status="${option.value}" class="rsvp-btn"
                  style="${this.styleObjectToString(this.getButtonStyle(option, isSelected))}"
                  ${this.updating ? 'disabled' : ''}>
            <span>${option.emoji}</span>
            <span>${option.label}</span>
          </button>
        `;
      });

      if (this.currentStatus) {
        html += `
          <button data-status="clear" class="rsvp-btn"
                  style="background-color: transparent; color: #6c757d; border: 1px solid #6c757d; border-radius: 4px; padding: 0.5rem 0.75rem; margin: 0.25rem; cursor: ${this.updating ? 'not-allowed' : 'pointer'}; opacity: ${this.updating ? 0.7 : 1}; font-size: 0.875rem;"
                  ${this.updating ? 'disabled' : ''}>
            Clear
          </button>
        `;
      }
      
      html += '</div>';

      if (this.updating) {
        html += '<div style="font-size: 0.875rem; color: #6c757d; text-align: center; margin-top: 0.5rem;">Updating RSVP...</div>';
      }

      if (this.error) {
        html += `<div style="color: #dc3545; font-size: 0.875rem; margin-top: 0.5rem;">${this.error}</div>`;
      }

      html += '</div>';
    } else {
      // Guest RSVP prompt
      html += `
        <div style="text-align: center;">
          <button id="guest-rsvp-btn-${this.container.id}" 
                  style="background-color: #007bff; color: #fff; border: none; border-radius: 4px; padding: 0.75rem 1.5rem; cursor: pointer; font-size: 0.875rem; font-weight: 500;">
            RSVP for This Event
          </button>
        </div>
      `;
    }

    // RSVP Stats
    if (this.showStats && this.stats.total > 0) {
      html += `
        <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #dee2e6; font-size: 0.875rem; color: #6c757d;">
          <div style="display: flex; justify-content: space-between;">
            <span>✅ ${this.stats.attending} Going</span>
            <span>🤔 ${this.stats.interested} Interested</span>
            <span>❌ ${this.stats.not_attending} Can't Go</span>
          </div>
          <div style="text-align: center; margin-top: 0.25rem;">
            Total responses: ${this.stats.total}
          </div>
        </div>
      `;
    }

    html += '</div>';
    this.container.innerHTML = html;

    // Add event listeners for RSVP buttons
    const rsvpButtons = this.container.querySelectorAll('.rsvp-btn');
    rsvpButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const status = e.currentTarget.dataset.status;
        if (status === 'clear') {
          this.updateRSVP(null);
        } else {
          this.updateRSVP(status);
        }
      });
    });

    // Add event listener for guest RSVP button
    const guestBtn = document.getElementById(`guest-rsvp-btn-${this.container.id}`);
    if (guestBtn) {
      guestBtn.addEventListener('click', () => {
        this.showGuestForm = true;
        this.render();
      });
    }
  }

  getButtonStyle(option, isSelected) {
    return {
      backgroundColor: isSelected ? option.color : 'transparent',
      color: isSelected ? '#fff' : option.color,
      border: `1px solid ${option.color}`,
      borderRadius: '4px',
      padding: '0.5rem 0.75rem',
      margin: '0.25rem',
      cursor: this.updating ? 'not-allowed' : 'pointer',
      opacity: this.updating ? 0.7 : 1,
      fontSize: '0.875rem',
      fontWeight: '500',
      transition: 'all 0.2s ease',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.25rem'
    };
  }

  styleObjectToString(styleObj) {
    return Object.entries(styleObj)
      .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
      .join('; ');
  }

  destroy() {
    // Clean up subscriptions
    this.unsubscribers.forEach(unsub => unsub());
    this.unsubscribers = [];
    
    // Clear container
    this.container.innerHTML = '';
  }
}

// Auto-initialize widgets on page load
document.addEventListener('DOMContentLoaded', () => {
  const widgets = document.querySelectorAll('[data-rsvp-widget]');
  widgets.forEach(container => {
    const options = {
      meetingId: container.dataset.meetingId,
      firebaseConfig: JSON.parse(container.dataset.firebaseConfig || '{}'),
      theme: container.dataset.theme || 'wordpress',
      compact: container.dataset.compact !== 'false',
      showStats: container.dataset.showStats !== 'false',
      showEventDetails: container.dataset.showEventDetails !== 'false',
      guestMode: container.dataset.guestMode !== 'false'
    };
    
    new WordPressRSVPVanilla(container, options);
  });
});

// Make class available globally for manual initialization
window.WordPressRSVPVanilla = WordPressRSVPVanilla;
