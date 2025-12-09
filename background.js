/**
 * Background Service Worker for GmailHL Local
 * Manages extension lifecycle and broadcasts configuration updates
 */

// Import LocalConfig (note: in service worker, we need to use importScripts)
importScripts('localConfig.js');

/**
 * Initialize extension on install
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('GmailHL Local installed/updated', details);
  
  try {
    // Initialize default settings if this is a fresh install
    if (details.reason === 'install') {
      await LocalConfig.saveSettings(LocalConfig.defaults);
      console.log('Default settings initialized');
      
      // Open options page on first install
      chrome.runtime.openOptionsPage();
    } else if (details.reason === 'update') {
      // Ensure all settings keys exist after update
      const settings = await LocalConfig.getSettings();
      await LocalConfig.saveSettings(settings);
      console.log('Settings validated after update');
    }
  } catch (error) {
    console.error('Error during installation:', error);
  }
});

/**
 * Listen for storage changes and broadcast to content scripts
 */
chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== 'local') {
    return;
  }
  
  console.log('Storage changed:', changes);
  
  try {
    // Get all Gmail tabs
    const tabs = await chrome.tabs.query({
      url: ['https://mail.google.com/*', 'https://inbox.google.com/*']
    });
    
    // Broadcast configuration update to all Gmail tabs
    for (const tab of tabs) {
      try {
        await chrome.tabs.sendMessage(tab.id, {
          type: 'configUpdated',
          changes: changes
        });
        console.log(`Configuration update sent to tab ${tab.id}`);
      } catch (error) {
        // Tab might not be ready or content script not loaded
        console.log(`Could not send message to tab ${tab.id}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Error broadcasting configuration update:', error);
  }
});

/**
 * Handle messages from content scripts and popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('Background received message:', message);
  
  (async () => {
    try {
      switch (message.type) {
        case 'getSettings':
          const settings = await LocalConfig.getSettings();
          sendResponse({ success: true, settings });
          break;
          
        case 'updateSettings':
          await LocalConfig.saveSettings(message.settings);
          sendResponse({ success: true });
          break;
          
        case 'toggleEnabled':
          const currentSettings = await LocalConfig.getSettings();
          currentSettings.enabled = !currentSettings.enabled;
          await LocalConfig.saveSettings(currentSettings);
          sendResponse({ success: true, enabled: currentSettings.enabled });
          break;
          
        case 'resetSettings':
          await LocalConfig.resetToDefaults();
          sendResponse({ success: true });
          break;
          
        case 'exportSettings':
          const exportData = await LocalConfig.exportSettings();
          sendResponse({ success: true, data: exportData });
          break;
          
        case 'importSettings':
          await LocalConfig.importSettings(message.data);
          sendResponse({ success: true });
          break;
          
        default:
          sendResponse({ success: false, error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ success: false, error: error.message });
    }
  })();
  
  // Return true to indicate we'll send response asynchronously
  return true;
});

/**
 * Handle extension icon click
 */
chrome.action.onClicked.addListener(async (tab) => {
  // This won't fire if popup is defined, but keeping for reference
  console.log('Extension icon clicked');
});

/**
 * Log startup
 */
console.log('GmailHL Local background service worker started');
