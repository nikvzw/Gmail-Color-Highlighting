# GmailHL Local-Only Architecture

## Overview

This is a local-only fork of GmailHL that stores all configuration in `chrome.storage.local` and works completely offline without any external dependencies.

## Key Differences from Original

### Removed Dependencies
- External backend integration
- Remote configuration fetching
- External authentication
- Analytics/tracking

### New Features
- Local storage for all settings
- Options UI for configuration management
- Import/export functionality for settings
- Real-time configuration updates

## Architecture Components

### 1. Storage Layer (`localConfig.js`)
- Manages all interactions with `chrome.storage.local`
- Provides default configuration
- Handles settings validation

### 2. Background Service Worker (`background.js`)
- Initializes default settings on install
- Listens for storage changes
- Broadcasts updates to content scripts
- Manages extension lifecycle

### 3. Content Script (`content.js`)
- Injects into Gmail pages
- Applies highlight rules to email rows
- Listens for configuration updates
- Communicates with page world script

### 4. Page World Script (`pageWorld.js`)
- Runs in Gmail's context
- Manipulates Gmail DOM directly
- Receives rules via postMessage

### 5. Options UI (`options.html` + `options.js`)
- Configuration management interface
- Rule creation and editing
- Color picker for highlights
- Import/export functionality

### 6. Popup UI (`popup.html` + `popup.js`)
- Quick toggle for enable/disable
- Link to options page
- Status display

## Data Structure

### Storage Schema
```javascript
{
  enabled: boolean,
  rules: [
    {
      id: string,
      type: 'unread' | 'to' | 'cc' | 'bcc' | 'domain' | 'email',
      value: string, // for domain/email rules
      color: string, // hex color
      enabled: boolean
    }
  ],
  colors: {
    unread: { enabled: boolean, color: string },
    mouseover: { enabled: boolean, color: string },
    selected: { enabled: boolean, color: string },
    to: { enabled: boolean, color: string },
    cc: { enabled: boolean, color: string },
    bcc: { enabled: boolean, color: string }
  },
  domains: [
    { domain: string, color: string, enabled: boolean }
  ],
  recipients: [
    { email: string, color: string, enabled: boolean }
  ]
}
```

## Communication Flow

1. **User changes settings in Options UI**
   - Options UI → `chrome.storage.local.set()`
   
2. **Storage change detected**
   - `chrome.storage.onChanged` → Background script
   
3. **Background broadcasts to content scripts**
   - Background → `chrome.tabs.sendMessage()` → Content scripts
   
4. **Content script updates Gmail**
   - Content script → `window.postMessage()` → Page world script
   - Page world script applies new rules to DOM

## Build Process

Since the original uses webpack bundling, the local version is built as:
- **Development**: Separate unbundled files for easy debugging
- **Production**: Can be bundled if needed, but works without bundling

## Installation

1. Load unpacked extension in Chrome
2. Navigate to `chrome://extensions/`
3. Enable Developer Mode
4. Click "Load unpacked"
5. Select the `GmailHL-Local` directory

## Configuration

1. Click extension icon
2. Click "Open Settings"
3. Configure highlight rules
4. Changes auto-save and apply immediately
