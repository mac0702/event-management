# Event Scheduler & Conflict Detector 📅

A sleek, interactive web application for scheduling events and automatically detecting conflicts. Built with vanilla JavaScript, HTML, and CSS with Tailwind styling.

## Features ✨

### Core Functionality

- **Event Scheduling**: Add events with descriptions, start times, and end times
- **Conflict Detection**: Automatically identifies overlapping events
- **Smart Resolution**: Provides intelligent suggestions to resolve conflicts
- **Working Hours Management**: Set and modify business hours constraints

### Event Management

- **Dynamic Event Types**: Automatically categorizes events (meetings, breaks, presentations)
- **Visual Timeline**: Clean, intuitive interface showing all scheduled events
- **Real-time Validation**: Instant feedback on scheduling conflicts
- **Event Deletion**: Easy removal of unwanted events

### Smart Features

- **Auto-suggestion**: Intelligent recommendations for resolving conflicts
- **Time Optimization**: Attempts to fit events within working hours
- **Duration Preservation**: Maintains original event durations when rescheduling
- **Visual Conflict Highlighting**: Clear indication of overlapping events

## Tech Stack 🛠️

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Styling**: Tailwind CSS
- **Icons**: Heroicons (via Tailwind)
- **Fonts**: Inter (Google Fonts)

## Getting Started 🚀

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- No server setup required - runs entirely in the browser

### Installation

1. **Clone or download** the project files
2. **Open** `index.html` in your web browser
3. **Start scheduling** events immediately!

### File Structure

```
event-management/
├── index.html      # Main HTML structure
├── style.css       # Custom styles
├── app.js         # Core JavaScript functionality
└── README.md      # This file
```

## Usage Guide 📖

### Adding Events

1. Enter an event description in the input field
2. Set the start time using the time picker
3. Set the end time using the time picker
4. Click "Add Event" to schedule

### Managing Working Hours

1. Use the "Working Hours" section to set business hours
2. Default hours: 8:00 AM - 6:00 PM
3. Events outside these hours will be flagged

### Conflict Resolution

- Conflicts are automatically detected and highlighted
- Click on suggested resolutions to apply them
- The system attempts to maintain event durations
- Events are rescheduled within working hours when possible

### Event Types

The system automatically categorizes events based on descriptions:

- **Meetings**: Contains "meeting" in description
- **Breaks**: Contains "break" in description
- **Presentations**: Contains "presentation" in description

## Key Functions 🔧

### Core Utilities

- `timeToMinutes()` / `minutesToTime()`: Time format conversion
- `addEvent()`: Creates new events in the schedule
- `detectConflicts()`: Identifies overlapping events
- `suggestResolutions()`: Provides conflict resolution options

### Schedule Management

- `renderSchedule()`: Updates the visual display
- `removeEvent()`: Deletes events from schedule
- `setWorkingHours()`: Updates business hour constraints

## Browser Compatibility 🌐

- ✅ Chrome (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Modern mobile browsers

## Contributing 🤝

This is a standalone project, but improvements are welcome! Some ideas for enhancements:

- **Recurring Events**: Support for daily/weekly/monthly recurring events
- **Calendar Integration**: Import/export to Google Calendar or iCal
- **Notifications**: Reminders and alerts for upcoming events
- **Multiple Day Support**: Extend beyond single-day scheduling
- **Team Scheduling**: Multi-user conflict detection
- **Event Priorities**: Priority-based conflict resolution

## License 📄

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).

## Support 💡

For questions or issues:

1. Check the browser console for any error messages
2. Ensure JavaScript is enabled in your browser
3. Try refreshing the page to reset the application state

---

**Made with ❤️ for efficient event management**
