# Installation & Testing Guide

## Quick Installation

### Step 1: Extract Files
If you have the ZIP file:
```bash
unzip GmailHL-Local.zip
```

### Step 2: Load Extension in Chrome

1. Open Chrome browser
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **Load unpacked**
5. Select the `GmailHL-Local` folder
6. Extension should now appear in your extensions list

### Step 3: Verify Installation

1. Look for the extension icon in your browser toolbar
2. Click the icon - popup should appear
3. Status should show "Active"
4. Click "Open Settings" to access configuration page

## Initial Configuration

### Basic Setup

1. **Open Settings**
   - Click extension icon
   - Click "Open Settings" button
   - Or right-click icon → Options

2. **Configure Basic Colors**
   - Toggle on/off for each color type
   - Click color picker to choose colors
   - Changes save automatically

3. **Add Domain Rules**
   - Scroll to "Domain-Based Highlighting"
   - Enter domain (e.g., `example.com`)
   - Choose color
   - Click "Add Domain"

4. **Add Email Rules**
   - Scroll to "Email Address Highlighting"
   - Enter email address
   - Choose color
   - Click "Add Email"

### Testing the Extension

1. **Open Gmail**
   - Navigate to https://mail.google.com
   - Log in to your account

2. **Verify Highlighting**
   - Check if unread emails are highlighted
   - Hover over emails to see hover color
   - Click email to see selected color

3. **Test Domain Rules**
   - Add a domain rule for a sender in your inbox
   - Refresh Gmail
   - Verify emails from that domain are highlighted

4. **Test Email Rules**
   - Add an email address rule
   - Refresh Gmail
   - Verify emails from that address are highlighted

## Testing Checklist

### ✅ Basic Functionality
- [ ] Extension loads without errors
- [ ] Popup opens and displays status
- [ ] Settings page opens
- [ ] Toggle on/off works
- [ ] Settings save automatically

### ✅ Color Configuration
- [ ] Unread email color applies
- [ ] Hover color works
- [ ] Selected email color works
- [ ] To/Cc/Bcc colors work
- [ ] Color picker changes apply immediately

### ✅ Domain Rules
- [ ] Can add domain rule
- [ ] Domain rule highlights emails
- [ ] Can toggle domain rule on/off
- [ ] Can change domain rule color
- [ ] Can delete domain rule

### ✅ Email Rules
- [ ] Can add email rule
- [ ] Email rule highlights emails
- [ ] Can toggle email rule on/off
- [ ] Can change email rule color
- [ ] Can delete email rule

### ✅ Import/Export
- [ ] Can export settings to JSON
- [ ] JSON file downloads correctly
- [ ] Can import settings from JSON
- [ ] Imported settings apply correctly
- [ ] Can reset to defaults

### ✅ Real-Time Updates
- [ ] Changes in settings apply without refresh
- [ ] Multiple Gmail tabs update simultaneously
- [ ] No console errors during updates

### ✅ Offline Functionality
- [ ] Extension works without internet
- [ ] Settings persist after browser restart
- [ ] No network errors in console

## Troubleshooting

### Extension Not Loading

**Problem**: Extension doesn't appear in extensions list

**Solutions**:
1. Check that all files are present in the folder
2. Verify `manifest.json` is valid JSON
3. Check Chrome console for errors: `chrome://extensions/` → Details → Errors
4. Try reloading the extension

### Highlights Not Appearing

**Problem**: Emails in Gmail are not highlighted

**Solutions**:
1. Check extension is enabled (click icon, verify status)
2. Refresh Gmail page (Ctrl+R or Cmd+R)
3. Open browser console (F12) and check for errors
4. Verify settings are configured correctly
5. Check that at least one rule is enabled

### Settings Not Saving

**Problem**: Changes to settings don't persist

**Solutions**:
1. Check browser storage permissions
2. Try exporting settings to verify storage access
3. Check browser console for storage errors
4. Verify sufficient storage quota available

### Colors Not Applying

**Problem**: Configured colors don't show on emails

**Solutions**:
1. Verify the rule is enabled (toggle switch on)
2. Check rule priority (more specific rules override general ones)
3. Refresh Gmail page
4. Check if Gmail's theme is interfering
5. Try different colors to ensure visibility

### Import Fails

**Problem**: Cannot import settings JSON file

**Solutions**:
1. Verify JSON file is valid (use JSON validator)
2. Check file was exported from this extension
3. Ensure file has correct structure
4. Try exporting current settings and comparing

## Advanced Testing

### Performance Testing

1. **Load Time**
   ```
   - Open Chrome DevTools (F12)
   - Go to Network tab
   - Refresh Gmail
   - Check extension load time
   ```

2. **Memory Usage**
   ```
   - Open Chrome Task Manager (Shift+Esc)
   - Find extension process
   - Monitor memory usage
   ```

3. **CPU Usage**
   ```
   - Open Chrome Task Manager
   - Monitor CPU during highlighting
   - Should be minimal (<1%)
   ```

### Stress Testing

1. **Many Rules**
   - Add 50+ domain rules
   - Add 50+ email rules
   - Verify performance remains good

2. **Large Inbox**
   - Test with inbox containing 1000+ emails
   - Verify highlighting applies correctly
   - Check for performance issues

3. **Rapid Changes**
   - Quickly toggle rules on/off
   - Rapidly change colors
   - Verify no race conditions

## Browser Console Commands

### Check Storage
```javascript
chrome.storage.local.get(null, (data) => console.log(data));
```

### Clear Storage
```javascript
chrome.storage.local.clear(() => console.log('Storage cleared'));
```

### Check Extension Status
```javascript
chrome.management.getSelf((info) => console.log(info));
```

## Development Mode

### Enable Verbose Logging

Edit `content.js` and `background.js` to add more console logs:

```javascript
const DEBUG = true;

if (DEBUG) {
  console.log('Debug info:', data);
}
```

### Live Reload

After making changes:
1. Go to `chrome://extensions/`
2. Click reload button on extension
3. Refresh Gmail page
4. Changes should be reflected

### Debugging

1. **Background Script**
   - Go to `chrome://extensions/`
   - Click "Service worker" link
   - Console opens for background script

2. **Content Script**
   - Open Gmail
   - Press F12 for DevTools
   - Console shows content script logs

3. **Popup**
   - Right-click extension icon
   - Select "Inspect popup"
   - Console opens for popup

4. **Options Page**
   - Open options page
   - Press F12 for DevTools
   - Console shows options page logs

## Automated Testing

### Using Selenium

```python
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

chrome_options = Options()
chrome_options.add_argument('--load-extension=/path/to/GmailHL-Local')

driver = webdriver.Chrome(options=chrome_options)
driver.get('https://mail.google.com')

# Test highlighting
# ... your test code ...
```

### Using Puppeteer

```javascript
const puppeteer = require('puppeteer');

const browser = await puppeteer.launch({
  headless: false,
  args: [
    '--disable-extensions-except=/path/to/GmailHL-Local',
    '--load-extension=/path/to/GmailHL-Local'
  ]
});

const page = await browser.newPage();
await page.goto('https://mail.google.com');

// Test highlighting
// ... your test code ...
```

## Security Testing

### Permissions Audit

Verify extension only requests necessary permissions:
- ✅ `storage` - Required for local storage
- ✅ `scripting` - Required for content scripts
- ✅ `tabs` - Required for tab management
- ✅ `host_permissions` - Only Gmail domains

### Privacy Audit

Verify no data leakage:
1. Open Network tab in DevTools
2. Use extension normally
3. Verify no external network requests
4. Confirm all data stays local

### Code Audit

Review code for security issues:
- No `eval()` usage
- No inline scripts
- No external script loading
- Proper input validation
- Safe DOM manipulation

## Reporting Issues

If you encounter issues:

1. **Check Console Logs**
   - Browser console (F12)
   - Extension console (chrome://extensions/)
   - Note any error messages

2. **Gather Information**
   - Chrome version
   - Extension version
   - Steps to reproduce
   - Expected vs actual behavior

3. **Create Bug Report**
   - Include console logs
   - Include screenshots if relevant
   - Describe environment
   - Provide reproduction steps

## Next Steps

After successful installation and testing:

1. **Customize Settings**
   - Configure colors to your preference
   - Add domain and email rules
   - Export settings for backup

2. **Regular Backups**
   - Export settings monthly
   - Store JSON file safely
   - Consider version control

3. **Stay Updated**
   - Check for updates
   - Review changelog
   - Test new features

## Support

For additional help:
- Check README.md for general information
- Review ARCHITECTURE.md for technical details
- See COMPARISON.md for feature comparisons
- Open issue on GitHub repository
