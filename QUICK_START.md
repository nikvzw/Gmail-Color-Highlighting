# Quick Start Guide - GmailHL Local

## Installation Steps

### 1. Extract the ZIP File

**Important**: Make sure you extract the ZIP file completely before loading it in Chrome.

**Windows**:
- Right-click `GmailHL-Local.zip`
- Select "Extract All..."
- Choose a location (e.g., `C:\Development\Chrome\`)
- Click "Extract"

**Mac**:
- Double-click `GmailHL-Local.zip`
- The folder will extract automatically

**Linux**:
```bash
unzip GmailHL-Local.zip
```

### 2. Verify Files

After extraction, you should see a folder called `GmailHL-Local` containing:

```
GmailHL-Local/
├── manifest.json          ← This file MUST be present
├── background.js
├── localConfig.js
├── content.js
├── pageWorld.js
├── popup.html
├── popup.js
├── options.html
├── options.js
├── icons/                 ← Folder with icon files
├── stylesheets/          ← Folder with CSS files
└── (documentation files)
```

**Check**: Open the `GmailHL-Local` folder and verify you can see `manifest.json` file.

### 3. Load in Chrome

1. Open Chrome browser
2. Type in address bar: `chrome://extensions/`
3. Enable **Developer mode** (toggle switch in top-right corner)
4. Click **"Load unpacked"** button
5. Navigate to and select the **`GmailHL-Local`** folder (not the ZIP file!)
6. Click **"Select Folder"** or **"Open"**

### 4. Verify Installation

After loading, you should see:
- Extension card with name "Gmail Row Highlighter (Local)"
- Version 2.0.0
- No errors displayed
- Extension icon in browser toolbar

## Troubleshooting

### Error: "Manifest file is missing or unreadable"

**Cause**: You're trying to load the wrong folder or the ZIP wasn't extracted properly.

**Solution**:
1. Make sure you extracted the ZIP file completely
2. Open the extracted folder and verify `manifest.json` is there
3. When clicking "Load unpacked", select the `GmailHL-Local` folder (the one containing `manifest.json`)
4. Do NOT select the parent folder or the ZIP file itself

**Correct path structure**:
```
✅ Correct: C:\Development\Chrome\GmailHL-Local\manifest.json
❌ Wrong:   C:\Development\Chrome\GmailHL-Local.zip
❌ Wrong:   C:\Development\Chrome\manifest.json (missing folder)
```

### Error: "Failed to load extension"

**Solutions**:
1. **Re-extract the ZIP file** to a new location
2. **Check file permissions** - make sure files aren't read-only
3. **Try a different location** - avoid OneDrive/Dropbox folders
4. **Check for hidden extensions** - file should be `manifest.json` not `manifest.json.txt`

### Error: "Service worker registration failed"

**Solution**:
1. Check that `background.js` exists in the folder
2. Verify no syntax errors in console
3. Try reloading the extension

### Extension loads but doesn't work

**Solutions**:
1. Open Gmail: https://mail.google.com
2. Refresh the Gmail page (Ctrl+R or Cmd+R)
3. Click extension icon to verify it's enabled
4. Check browser console (F12) for errors
5. Try disabling and re-enabling the extension

## First-Time Setup

Once installed successfully:

1. **Click the extension icon** in your toolbar
2. **Verify status shows "Active"**
3. **Click "Open Settings"**
4. **Configure your preferences**:
   - Enable/disable colors
   - Add domain rules
   - Add email rules
5. **Open Gmail** and verify highlighting works

## Testing

To verify it's working:

1. Go to https://mail.google.com
2. Log in to your account
3. Look for highlighted email rows
4. Hover over emails to see hover color
5. Click an email to see selected color

## Need Help?

If you're still having issues:

1. **Check the full path** where you extracted files
2. **Verify manifest.json exists** in that folder
3. **Take a screenshot** of:
   - The folder contents showing manifest.json
   - The error message in Chrome
4. **Check Chrome version** - requires Chrome 88 or newer

## Manual Verification

Run these checks:

### Check 1: Folder Structure
Open the `GmailHL-Local` folder and count files:
- Should have 9 JavaScript files
- Should have 3 HTML files
- Should have 3 CSS files in `stylesheets/` folder
- Should have 9 PNG/GIF files in `icons/` folder
- Should have 1 `manifest.json` file

### Check 2: Manifest Content
Open `manifest.json` in a text editor. First line should be:
```json
{
  "manifest_version": 3,
```

If it shows anything else, the file is corrupted.

### Check 3: File Sizes
Check that files have reasonable sizes:
- `manifest.json`: ~1 KB
- `localConfig.js`: ~7 KB
- `background.js`: ~4 KB
- `content.js`: ~4 KB
- `pageWorld.js`: ~7 KB
- `options.js`: ~14 KB

If any file is 0 KB, re-extract the ZIP.

## Alternative: Direct Folder Use

If ZIP extraction is problematic, you can also:

1. Copy the entire `GmailHL-Local` folder directly
2. Place it in a permanent location (not Downloads)
3. Load that folder in Chrome

The folder must stay in that location as long as you use the extension.

## Success Checklist

- [ ] ZIP file extracted completely
- [ ] `manifest.json` file is visible in folder
- [ ] Folder contains 26+ files
- [ ] Chrome Developer mode is enabled
- [ ] "Load unpacked" selected the correct folder
- [ ] Extension appears in extensions list
- [ ] No error messages shown
- [ ] Extension icon appears in toolbar
- [ ] Clicking icon shows popup
- [ ] Settings page opens

If all checked, you're ready to use the extension!
