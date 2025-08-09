// Firebase Configuration for EmbeddableRSVPWidget
// Copy this configuration and use it when embedding the widget

const firebaseConfig = {
  apiKey: "AIzaSyCDDAhiIzuhswSowJJyrSkivcJZRSSjNXQ",
  authDomain: "meetingcardapp.firebaseapp.com",
  projectId: "meetingcardapp",
  storageBucket: "meetingcardapp.firebasestorage.app",
  messagingSenderId: "1014603944277",
  appId: "1:1014603944277:web:1557bff16ab33658e61fdc"
};

// Example usage with your Firebase config:
/*
<EmbeddableRSVPWidget
  firebaseConfig={firebaseConfig}
  meetingId="your-meeting-id"
  showEventDetails={true}
  showGuestCount={true}
  requireAuth={true}
/>
*/

// WordPress Integration Example:
/*
<EmbeddableRSVPWidget
  firebaseConfig={firebaseConfig}
  useWordPressContext={true}
  wpPostId="<?php echo get_the_ID(); ?>"
  wpUserEmail="<?php echo wp_get_current_user()->user_email; ?>"
  wpUserName="<?php echo wp_get_current_user()->display_name; ?>"
  showEventDetails={true}
  showGuestCount={true}
/>
*/

export default firebaseConfig;
