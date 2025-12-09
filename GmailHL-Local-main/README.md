# Gmail Row Highlighter (Local)

A local-only Chrome extension for highlighting email rows in Gmail based on customizable rules. All configuration is stored locally in your browser with no external dependencies.

## Features

- **Local Storage**: All settings stored in `chrome.storage.local` - no cloud dependencies
- **Customizable Colors**: Configure highlight colors for different email types
- **Domain-Based Rules**: Highlight emails from specific domains
- **Email Address Rules**: Highlight emails from specific senders
- **Recipient-Based Highlighting**: Different colors for To/Cc/Bcc emails
- **Unread Email Highlighting**: Highlight unread emails
- **Import/Export**: Backup and restore your settings as JSON
- **Real-Time Updates**: Changes apply immediately without page refresh
- **Offline Support**: Works completely offline

## Installation

### From Source

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the `GmailHL-Local` directory

## Usage

### Quick Start

1. Click the extension icon in your browser toolbar
2. Toggle the extension on/off
3. Click "Open Settings" to configure highlight rules

### Configuration

#### Basic Colors

Configure colors for:
- **Unread Emails**: Highlight unread messages
- **Mouse Hover**: Color when hovering over emails
- **Selected Email**: Color for selected emails

#### Recipient-Based Highlighting

Set different colors for emails where you are:
- **To**: Primary recipient
- **Cc**: Carbon copied
- **Bcc**: Blind carbon copied

#### Domain Rules

Highlight all emails from specific domains:
1. Enter domain name (e.g., `example.com`)
2. Choose a color
3. Click "Add Domain"

#### Email Address Rules

Highlight emails from specific addresses:
1. Enter email address (e.g., `user@example.com`)
2. Choose a color
3. Click "Add Email"

### Import/Export Settings

#### Export
1. Open Settings
2. Click "Export Settings"
3. Save the JSON file

#### Import
1. Open Settings
2. Click "Import Settings"
3. Select your previously exported JSON file

#### Reset
Click "Reset to Defaults" to restore default settings (this cannot be undone)

## Rule Priority

When multiple rules match an email, the following priority order applies:

1. Specific email address rules (highest priority)
2. Domain rules
3. Recipient-based rules (Bcc > Cc > To)
4. Unread email rule
5. Default Gmail colors (lowest priority)

## Technical Details

### Architecture

- **manifest.json**: Extension configuration
- **background.js**: Service worker for lifecycle management
- **localConfig.js**: Storage management layer
- **content.js**: Content script injected into Gmail
- **pageWorld.js**: Script running in Gmail's page context
- **options.html/js**: Settings page
- **popup.html/js**: Extension popup

### Storage Structure

Settings are stored in `chrome.storage.local` with the following structure:

```json
{
  "enabled": true,
  "colors": {
    "unread": { "enabled": true, "color": "#f4f7f7" },
    "mouseover": { "enabled": true, "color": "#f4f7f7" },
    "selected": { "enabled": true, "color": "#c2dbff" },
    "to": { "enabled": true, "color": "#e3f2fd" },
    "cc": { "enabled": true, "color": "#fff3e0" },
    "bcc": { "enabled": true, "color": "#f3e5f5" }
  },
  "domains": [
    {
      "id": "1234567890",
      "domain": "example.com",
      "color": "#e8f5e9",
      "enabled": true
    }
  ],
  "recipients": [
    {
      "id": "1234567891",
      "email": "user@example.com",
      "color": "#fff9c4",
      "enabled": true
    }
  ]
}
```

## Differences from Original Version

This local version differs from the original CloudHQ-based version:

### Removed
- CloudHQ backend integration
- Remote configuration fetching
- External authentication
- Analytics/tracking
- Network dependencies

### Added
- Local storage management
- Import/export functionality
- Standalone options page
- Real-time configuration updates
- Complete offline support

## Browser Compatibility

- Chrome 88+
- Edge 88+
- Any Chromium-based browser supporting Manifest V3

## Privacy

This extension:
- ✅ Stores all data locally in your browser
- ✅ Does not send any data to external servers
- ✅ Does not track your usage
- ✅ Does not require authentication
- ✅ Works completely offline
- ✅ Only accesses Gmail pages (mail.google.com)

## Troubleshooting

### Highlights not appearing
1. Check that the extension is enabled (click icon)
2. Refresh Gmail page
3. Check browser console for errors (F12)

### Settings not saving
1. Check browser storage permissions
2. Try exporting settings to verify storage access
3. Check for browser storage quota issues

### Extension not loading
1. Verify all files are present
2. Check manifest.json syntax
3. Look for errors in `chrome://extensions/`

## Development

### File Structure
```
GmailHL-Local/
├── manifest.json
├── background.js
├── localConfig.js
├── content.js
├── pageWorld.js
├── popup.html
├── popup.js
├── options.html
├── options.js
├── icons/
│   └── *.png
└── stylesheets/
    ├── options.css
    ├── popup.css
    └── gmail-highlighter.css
```

### Testing
1. Make changes to source files
2. Go to `chrome://extensions/`
3. Click "Reload" button on the extension
4. Refresh Gmail page

## License

This is a local-only fork of the original GmailHL extension. Please refer to the original project for licensing information.

## Support

For issues, questions, or feature requests, please open an issue on the GitHub repository.

## Credits

Based on the original Gmail Row Highlighter by CloudHQ, reimplemented as a local-only version with no external dependencies.
