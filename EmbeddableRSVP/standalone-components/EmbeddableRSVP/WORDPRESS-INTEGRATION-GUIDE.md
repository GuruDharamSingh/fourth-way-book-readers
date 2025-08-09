# WordPress RSVP Widget - Complete Integration Guide

## 🎯 Overview

Complete WordPress embeddable RSVP widget system that integrates with your Firebase backend and SendGrid email automation. Based on your existing RSVPInApp and RSVPContainer components.

## 📦 Package Contents

### Core Files

- `WordPressRSVPWidget.js` - React component version
- `WordPressRSVPVanilla.js` - Pure JavaScript version (recommended for WordPress)
- `elkdonis-rsvp-widget.php` - WordPress plugin file
- `wordpress-rsvp-widget.css` - Complete styling
- `README.md` - This guide

### Integration Options

## 🚀 Option 1: WordPress Plugin (Recommended)

### Installation Steps:

1. **Create Plugin Directory**

   ```
   wp-content/plugins/elkdonis-rsvp/
   ├── elkdonis-rsvp-widget.php
   ├── WordPressRSVPVanilla.js
   └── wordpress-rsvp-widget.css
   ```

2. **Activate Plugin**

   - Go to WordPress Admin → Plugins
   - Find "Elkdonis RSVP Widget"
   - Click Activate

3. **Configure Firebase**

   - Go to Settings → Elkdonis RSVP
   - Enter your Firebase configuration:
     ```json
     {
       "apiKey": "your-api-key",
       "authDomain": "your-project.firebaseapp.com",
       "projectId": "your-project-id",
       "storageBucket": "your-project.appspot.com",
       "messagingSenderId": "123456789",
       "appId": "1:123456789:web:abcdef123456"
     }
     ```

4. **Use Shortcode**
   ```
   [elkdonis_rsvp meeting_id="your-meeting-id"]
   ```

### Shortcode Parameters:

- `meeting_id` (required) - Your Firebase meeting ID
- `theme` - wordpress, default, minimal (default: wordpress)
- `compact` - true/false (default: true)
- `show_stats` - true/false (default: true)
- `show_event_details` - true/false (default: true)
- `guest_mode` - true/false (default: true)

### Examples:

```
[elkdonis_rsvp meeting_id="abc123"]
[elkdonis_rsvp meeting_id="abc123" theme="minimal" compact="false"]
[elkdonis_rsvp meeting_id="abc123" show_stats="false" guest_mode="false"]
```

## 🚀 Option 2: Direct HTML Embed

### Manual Integration:

1. **Upload Files to Your Server**

   ```
   your-domain.com/
   ├── rsvp-widget/
   │   ├── WordPressRSVPVanilla.js
   │   └── wordpress-rsvp-widget.css
   ```

2. **Add to WordPress Page/Post**

   ```html
   <!-- In your page/post editor (HTML mode) -->
   <link rel="stylesheet" href="/rsvp-widget/wordpress-rsvp-widget.css" />

   <div
     id="my-rsvp-widget"
     data-rsvp-widget="true"
     data-meeting-id="your-meeting-id"
     data-firebase-config='{"apiKey":"...","authDomain":"..."}'
   >
     <div style="text-align: center; padding: 2rem;">
       Loading RSVP widget...
     </div>
   </div>

   <script src="/rsvp-widget/WordPressRSVPVanilla.js"></script>
   ```

## 🔧 Technical Integration

### SendGrid Email Flow:

```
User RSVPs → WordPress Widget → Firebase Firestore → Firebase Function → SendGrid Email
```

### Status Mapping:

- Widget: `attending` → Firebase: `yes` → SendGrid: ✅ confirmation
- Widget: `interested` → Firebase: `maybe` → SendGrid: 🤔 maybe email
- Widget: `not_attending` → Firebase: `no` → SendGrid: ❌ decline email

### Required Firebase Collections:

- `meetings/{meetingId}` - Meeting data
- `rsvps/{meetingId}_{userId}` - RSVP responses
- `users/{userId}` - User profiles (for guest mode)

### Firebase Function Integration:

Your existing `sendRSVPNotification` function will automatically handle emails when RSVPs are created/updated through the widget.

## 🎨 Customization

### CSS Customization:

```css
/* Override widget styles */
.elkdonis-rsvp-widget {
  border-color: your-theme-color;
  font-family: your-theme-font;
}

.elkdonis-rsvp-widget .rsvp-btn.attending.selected {
  background-color: your-brand-color;
}
```

### Theme Integration:

The widget automatically adapts to your WordPress theme's styles and supports:

- Light/dark mode detection
- High contrast mode
- Mobile responsive design
- WordPress block editor compatibility

## 📧 Email Templates

### Current SendGrid Templates:

- `d-48b9d1336de74351a1b5f82f8c0518c6` - RSVP confirmation
- `d-5262a029863d408fb46e68ff542c0020` - 3-day reminder

### Template Data Available:

```json
{
  "userName": "Guest Name",
  "meetingTitle": "Event Title",
  "meetingDate": "2025-07-20",
  "meetingTime": "7:00 PM",
  "meetingLocation": "Event Location",
  "rsvpStatus": "yes|maybe|no",
  "organizationName": "Elkdonis Arts Collective"
}
```

## 🔒 Security Features

### Guest Mode Security:

- Anonymous Firebase authentication
- Email validation
- Rate limiting through Firebase rules
- No persistent user accounts needed

### Data Protection:

- GDPR-compliant email collection
- Minimal data storage
- User consent through RSVP action
- Right to withdraw (clear RSVP)

## 🐛 Troubleshooting

### Common Issues:

1. **Widget doesn't load**

   - Check Firebase configuration
   - Verify JavaScript console for errors
   - Ensure internet connectivity for Firebase SDK

2. **RSVPs not saving**

   - Check Firebase security rules
   - Verify meeting ID exists
   - Check browser console for authentication errors

3. **Emails not sending**

   - Verify SendGrid API key in Firebase Functions
   - Check Firebase Functions logs
   - Ensure template IDs are correct

4. **Styling issues**
   - Check CSS conflicts with theme
   - Use theme="minimal" for clean slate
   - Add custom CSS overrides

### Debug Mode:

Add `data-debug="true"` to widget container for console logging:

```html
<div data-rsvp-widget="true" data-debug="true" ...></div>
```

## 🚀 Deployment Checklist

### Before Going Live:

- [ ] Firebase configuration tested
- [ ] SendGrid templates configured
- [ ] Email sending tested
- [ ] Guest mode tested
- [ ] Mobile responsiveness checked
- [ ] WordPress theme compatibility verified
- [ ] Security rules configured
- [ ] Backup system in place

### Production Settings:

- Set Firebase to production mode
- Configure CORS for your domain
- Set up monitoring for email delivery
- Test with real email addresses

## 📈 Analytics & Monitoring

### Available Metrics:

- RSVP conversion rates
- Email delivery success
- User engagement patterns
- Popular meeting times

### Firebase Analytics:

The widget automatically logs events you can track:

- `rsvp_started` - User begins RSVP process
- `rsvp_completed` - User submits RSVP
- `email_sent` - Confirmation email triggered

## 🔮 Future Enhancements

### Planned Features:

- Calendar integration (.ics export)
- Social sharing buttons
- Waitlist functionality
- Advanced email automation
- Multi-language support
- Custom branding options

### API Extensions:

- WordPress REST API endpoints
- Webhook integrations
- Third-party calendar sync
- CRM integrations

---

## 💡 Usage Examples

### Blog Post Integration:

```html
<!-- In your blog post -->
<h2>Join Our Workshop</h2>
<p>We're excited to invite you to our upcoming creative workshop...</p>

[elkdonis_rsvp meeting_id="workshop-2025-07-25" theme="wordpress"]

<p>Questions? Contact us at info@elkdonis-arts.org</p>
```

### Event Page:

```html
[elkdonis_rsvp meeting_id="summer-gallery-opening" show_event_details="true"
show_stats="true" compact="false"]
```

### Sidebar Widget:

```html
[elkdonis_rsvp meeting_id="weekly-meetup" theme="minimal" compact="true"
show_event_details="false"]
```

This WordPress widget system provides a complete bridge between your existing Firebase/SendGrid infrastructure and WordPress, enabling seamless RSVP functionality with full email automation!
