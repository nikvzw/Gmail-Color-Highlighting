/**
 * Popup Script for GmailHL Local
 * Handles extension popup interactions
 */

(function() {
  'use strict';
  
  let currentSettings = null;
  
  /**
   * Initialize popup
   */
  async function init() {
    console.log('Popup initializing...');
    
    try {
      // Load settings
      await loadSettings();
      
      // Update UI
      updateUI();
      
      // Set up event listeners
      setupEventListeners();
      
      console.log('Popup initialized');
    } catch (error) {
      console.error('Error initializing popup:', error);
      updateStatus('Error', false);
    }
  }
  
  /**
   * Load settings from storage
   */
  async function loadSettings() {
    currentSettings = await LocalConfig.getSettings();
    console.log('Settings loaded:', currentSettings);
  }
  
  /**
   * Update UI elements
   */
  function updateUI() {
    if (!currentSettings) {
      return;
    }
    
    // Update toggle
    const toggle = document.getElementById('toggle-enabled');
    toggle.checked = currentSettings.enabled;
    
    // Update status
    updateStatus(
      currentSettings.enabled ? 'Active' : 'Disabled',
      currentSettings.enabled
    );
    
    // Update stats
    const domainCount = currentSettings.domains ? currentSettings.domains.length : 0;
    const recipientCount = currentSettings.recipients ? currentSettings.recipients.length : 0;
    
    document.getElementById('domain-count').textContent = domainCount;
    document.getElementById('recipient-count').textContent = recipientCount;
  }
  
  /**
   * Update status display
   */
  function updateStatus(text, isActive) {
    const statusText = document.getElementById('status-text');
    const statusIcon = document.getElementById('status-icon');
    
    statusText.textContent = text;
    
    if (isActive) {
      statusIcon.style.color = '#28a745';
      statusText.style.color = '#28a745';
    } else {
      statusIcon.style.color = '#dc3545';
      statusText.style.color = '#dc3545';
    }
  }
  
  /**
   * Set up event listeners
   */
  function setupEventListeners() {
    // Toggle enabled/disabled
    document.getElementById('toggle-enabled').addEventListener('change', async (e) => {
      try {
        currentSettings.enabled = e.target.checked;
        await LocalConfig.saveSettings(currentSettings);
        updateStatus(
          currentSettings.enabled ? 'Active' : 'Disabled',
          currentSettings.enabled
        );
        console.log('Extension toggled:', currentSettings.enabled);
      } catch (error) {
        console.error('Error toggling extension:', error);
        // Revert toggle on error
        e.target.checked = !e.target.checked;
      }
    });
    
    // Open settings page
    document.getElementById('open-settings').addEventListener('click', () => {
      chrome.runtime.openOptionsPage();
      window.close();
    });
    
    // Refresh Gmail
    document.getElementById('refresh-gmail').addEventListener('click', async (e) => {
      e.preventDefault();
      
      try {
        // Find Gmail tabs and reload them
        const tabs = await chrome.tabs.query({
          url: ['https://mail.google.com/*', 'https://inbox.google.com/*']
        });
        
        if (tabs.length > 0) {
          for (const tab of tabs) {
            await chrome.tabs.reload(tab.id);
          }
          window.close();
        } else {
          // No Gmail tabs open, open one
          await chrome.tabs.create({ url: 'https://mail.google.com' });
          window.close();
        }
      } catch (error) {
        console.error('Error refreshing Gmail:', error);
      }
    });
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
})();
