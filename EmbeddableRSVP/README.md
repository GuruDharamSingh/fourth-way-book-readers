# Embeddable RSVP Widget for WordPress

## 🎯 Overview

A standalone RSVP component that can be embedded in any website, particularly WordPress, without requiring the full meetingcardapp infrastructure.

## 🏗️ Architecture Options

### Option 1: React Widget with CDN

```html
<!-- WordPress shortcode or HTML embed -->
<div
  id="rsvp-widget"
  data-event-id="your-event-id"
  data-api-url="https://your-api.com"
></div>
<script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
<script src="https://your-domain.com/rsvp-widget.js"></script>
```

### Option 2: Vanilla JavaScript Widget

```html
<!-- No React dependency - pure JavaScript -->
<div id="rsvp-widget" data-event-id="your-event-id"></div>
<script src="https://your-domain.com/rsvp-widget-vanilla.js"></script>
<link rel="stylesheet" href="https://your-domain.com/rsvp-widget.css" />
```

### Option 3: WordPress Plugin

- Custom WordPress plugin with admin panel
- Shortcode support: `[rsvp_widget event_id="123"]`
- Database integration with WordPress tables

## 🛠️ Technical Requirements

### Backend API Endpoints Needed:

1. `GET /api/rsvp/{event_id}` - Get current RSVP status
2. `POST /api/rsvp/{event_id}` - Submit RSVP
3. `GET /api/event/{event_id}` - Get event details

### Authentication Options:

1. **Email-based**: Simple email input (no password)
2. **Guest RSVP**: Name + email combination
3. **Social Login**: Google, Facebook integration
4. **WordPress User**: Integrate with WP user system

### Data Storage Options:

1. **External API**: Your Firebase/custom backend
2. **WordPress Database**: Store in WP custom tables
3. **Hybrid**: Cache in WP, sync with external API

## 📱 Widget Features

### Core Features:

- ✅ Compact button interface (Going/Maybe/Can't Go)
- ✅ Real-time status updates
- ✅ Guest name/email collection
- ✅ Event details display
- ✅ Responsive design
- ✅ GDPR-compliant data handling

### Advanced Features:

- 📊 RSVP count display
- 📧 Email confirmations
- 🔗 Calendar integration (.ics export)
- 📱 Social sharing
- 🎨 Customizable styling
- 📈 Analytics tracking

## 🎨 Customization Options

### Styling:

```javascript
// Configuration object
window.RSVPWidgetConfig = {
  eventId: "your-event-id",
  apiUrl: "https://your-api.com",
  theme: {
    primaryColor: "#007bff",
    successColor: "#28a745",
    warningColor: "#ffc107",
    dangerColor: "#dc3545",
    borderRadius: "4px",
    fontFamily: "Arial, sans-serif",
  },
  showGuestCount: true,
  requireEmail: true,
  enableSocialShare: false,
};
```

## 🚀 Implementation Plan

### Phase 1: Standalone React Component

1. Extract RSVP logic from MeetingCard
2. Remove Firebase dependencies
3. Add generic API integration
4. Create build pipeline for CDN distribution

### Phase 2: Vanilla JavaScript Version

1. Rewrite in pure JavaScript
2. No framework dependencies
3. Lightweight CSS styling
4. Cross-browser compatibility

### Phase 3: WordPress Plugin

1. Create WordPress plugin structure
2. Admin panel for configuration
3. Shortcode implementation
4. Database integration

### Phase 4: Advanced Features

1. Analytics dashboard
2. A/B testing capabilities
3. Advanced styling options
4. Multi-language support

## 📦 Deliverables

1. **RSVPWidget.js** - Standalone React component
2. **rsvp-widget-vanilla.js** - Pure JavaScript version
3. **rsvp-widget.css** - Styling
4. **WordPress Plugin** - Complete WP integration
5. **API Documentation** - Backend integration guide
6. **Demo Page** - Live examples and configuration
