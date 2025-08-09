# EmbeddableRSVPWidget Configuration Guide

## Overview

The enhanced EmbeddableRSVPWidget now supports Firebase integration with SendGrid email automation, WordPress context detection, and optional Chakra UI styling.

## Required Configuration

### 1. Firebase Configuration

To enable Firebase integration with SendGrid emails, provide your Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id",
};

<EmbeddableRSVPWidget
  firebaseConfig={firebaseConfig}
  meetingId="your-meeting-id"
  // ... other props
/>;
```

### 2. WordPress Integration

Enable WordPress context detection to automatically pull user data and event information:

```javascript
<EmbeddableRSVPWidget
  useWordPressContext={true}
  wpPostId={get_the_ID()}
  wpUserId={get_current_user_id()}
  wpUserEmail="<?php echo wp_get_current_user()->user_email; ?>"
  wpUserName="<?php echo wp_get_current_user()->display_name; ?>"
  // ... other props
/>
```

### 3. WordPress JavaScript Context

Add this to your WordPress theme's functions.php or in your page template:

```php
// Add WordPress context to window object
add_action('wp_head', function() {
    if (is_single() || is_page()) {
        $current_user = wp_get_current_user();
        ?>
        <script>
        window.wp_post_id = <?php echo get_the_ID(); ?>;
        window.wp_post_title = <?php echo json_encode(get_the_title()); ?>;
        window.wp_post_type = <?php echo json_encode(get_post_type()); ?>;
        window.wp_user_id = <?php echo $current_user->ID; ?>;
        window.wp_user_email = <?php echo json_encode($current_user->user_email); ?>;
        window.wp_user_name = <?php echo json_encode($current_user->display_name); ?>;

        // Event-specific data (if using event plugins)
        <?php if (function_exists('tribe_get_event_meta')): ?>
        window.wp_event_date = <?php echo json_encode(tribe_get_start_date()); ?>;
        window.wp_event_location = <?php echo json_encode(tribe_get_venue()); ?>;
        <?php endif; ?>
        </script>
        <?php
    }
});
```

## Component Props

### Core Props

- `meetingId` (string): The meeting/event ID
- `eventId` (string): Alternative to meetingId
- `showEventDetails` (boolean): Show event title, date, location
- `showGuestCount` (boolean): Display RSVP counts
- `requireAuth` (boolean): Require name/email before RSVP

### Firebase Integration

- `firebaseConfig` (object): Firebase configuration object
- Enable this to get automatic SendGrid email notifications

### WordPress Integration

- `useWordPressContext` (boolean): Enable WordPress context detection
- `wpPostId` (string): WordPress post ID
- `wpUserId` (string): WordPress user ID
- `wpUserEmail` (string): WordPress user email
- `wpUserName` (string): WordPress user display name

### Styling Options

- `useChakraUI` (boolean): Use Chakra UI components instead of inline styles
- `theme` (object): Custom theme colors and styles
- `customClass` (string): Additional CSS class

### API Fallback

- `apiEndpoint` (string): Fallback API endpoint if Firebase not available

### Event Callbacks

- `onRSVPChange` (function): Called when RSVP status changes

## SendGrid Email Integration

When Firebase is configured, the widget automatically triggers SendGrid emails through your Firebase Functions:

### Required Firebase Functions

Your Firebase Functions should include:

- `sendRSVPNotification`: Sends confirmation email when RSVP is submitted
- `sendMeetingReminders`: Sends reminder emails before events

### Email Template IDs

Configure in your Firebase Functions:

- RSVP Confirmation: `d-48b9d1336de74351a1b5f82f8c0518c6`
- Meeting Reminder: `d-5262a029863d408fb46e68ff542c0020`

### Required Firestore Data Structure

**Meetings Collection:**

```javascript
{
  title: "Meeting Title",
  date: "2024-01-15",
  time: "10:00 AM",
  location: "Conference Room A",
  // ... other meeting data
}
```

**RSVPs Collection:**

```javascript
{
  meetingId: "meeting-id",
  userEmail: "user@example.com",
  userName: "User Name",
  status: "yes", // yes|maybe|no (Firebase Function format)
  meetingTitle: "Meeting Title",
  timestamp: serverTimestamp(),
  source: "embeddable-widget"
}
```

## Status Mapping

The widget automatically maps between component and Firebase Function status formats:

**Component Format → Firebase Function Format:**

- `attending` → `yes`
- `interested` → `maybe`
- `not_attending` → `no`

## Example Usage

### Basic Firebase Integration

```javascript
<EmbeddableRSVPWidget
  meetingId="abc123"
  firebaseConfig={yourFirebaseConfig}
  showEventDetails={true}
  showGuestCount={true}
  requireAuth={true}
/>
```

### WordPress Event Page Integration

```javascript
<EmbeddableRSVPWidget
  firebaseConfig={yourFirebaseConfig}
  useWordPressContext={true}
  wpPostId="<?php echo get_the_ID(); ?>"
  wpUserEmail="<?php echo wp_get_current_user()->user_email; ?>"
  wpUserName="<?php echo wp_get_current_user()->display_name; ?>"
  showEventDetails={true}
  showGuestCount={true}
  useChakraUI={false}
/>
```

### API Fallback Integration

```javascript
<EmbeddableRSVPWidget
  meetingId="abc123"
  apiEndpoint="https://your-api.com/rsvp"
  showEventDetails={true}
  showGuestCount={true}
/>
```

## Next Steps

1. **Configure Firebase**: Set up your Firebase project with the provided firebaseConfig
2. **Deploy Firebase Functions**: Ensure your SendGrid email functions are deployed
3. **Test WordPress Context**: Verify WordPress context detection is working
4. **Customize Styling**: Adjust theme colors and enable Chakra UI if desired
5. **Test Email Flow**: Submit test RSVPs to verify SendGrid emails are sent

## Troubleshooting

### Firebase Connection Issues

- Check firebaseConfig values are correct
- Ensure Firebase Functions are deployed
- Verify Firestore security rules allow widget access

### WordPress Context Not Detected

- Verify WordPress context JavaScript is added to page
- Check browser console for context detection warnings
- Ensure wp_post_id and user data are available

### SendGrid Emails Not Sent

- Check Firebase Function logs for errors
- Verify SendGrid API key is configured in Firebase Functions
- Ensure required fields (userEmail, userName, meetingTitle) are present

### Styling Issues

- Try disabling Chakra UI if components don't render
- Check theme object for correct color values
- Verify CSS conflicts with WordPress theme
