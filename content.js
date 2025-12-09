/**
 * Content Script for GmailHL Local
 * Runs in Gmail context and applies highlight rules
 */

(async function() {
  'use strict';
  
  console.log('GmailHL Local content script loaded');
  
  let currentSettings = null;
  let observer = null;
  
  /**
   * Initialize the highlighter
   */
  async function init() {
    try {
      // Load settings
      currentSettings = await LocalConfig.getSettings();
      console.log('Settings loaded:', currentSettings);
      
      // Inject page world script
      injectPageWorldScript();
      
      // Apply initial highlighting
      applyHighlighting();
      
      // Set up mutation observer to handle dynamically loaded emails
      setupObserver();
      
      // Listen for messages from background script
      chrome.runtime.onMessage.addListener(handleMessage);
      
      console.log('GmailHL Local initialized successfully');
    } catch (error) {
      console.error('Error initializing GmailHL Local:', error);
    }
  }
  
  /**
   * Inject page world script into Gmail's context
   */
  function injectPageWorldScript() {
    const script = document.createElement('script');
    script.src = chrome.runtime.getURL('pageWorld.js');
    script.onload = function() {
      this.remove();
    };
    (document.head || document.documentElement).appendChild(script);
    console.log('Page world script injected');
  }
  
  /**
   * Handle messages from background script
   */
  function handleMessage(message, sender, sendResponse) {
    console.log('Content script received message:', message);
    
    if (message.type === 'configUpdated') {
      reloadSettings();
    }
    
    return true;
  }
  
  /**
   * Reload settings and reapply highlighting
   */
  async function reloadSettings() {
    try {
      currentSettings = await LocalConfig.getSettings();
      console.log('Settings reloaded:', currentSettings);
      applyHighlighting();
    } catch (error) {
      console.error('Error reloading settings:', error);
    }
  }
  
  /**
   * Apply highlighting to email rows
   */
  function applyHighlighting() {
    if (!currentSettings || !currentSettings.enabled) {
      console.log('Highlighting disabled');
      removeAllHighlights();
      return;
    }
    
    // Send settings to page world script
    window.postMessage({
      type: 'GMAILHL_UPDATE_CONFIG',
      settings: currentSettings
    }, '*');
    
    console.log('Highlighting configuration sent to page world');
  }
  
  /**
   * Remove all highlights
   */
  function removeAllHighlights() {
    window.postMessage({
      type: 'GMAILHL_REMOVE_HIGHLIGHTS'
    }, '*');
  }
  
  /**
   * Set up mutation observer to watch for new email rows
   */
  function setupObserver() {
    // Disconnect existing observer if any
    if (observer) {
      observer.disconnect();
    }
    
    // Create new observer
    observer = new MutationObserver((mutations) => {
      // Check if new email rows were added
      let shouldReapply = false;
      
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Check if it's an email row or contains email rows
              if (node.matches && (
                  node.matches('tr[role="row"]') ||
                  node.querySelector('tr[role="row"]')
              )) {
                shouldReapply = true;
                break;
              }
            }
          }
        }
        if (shouldReapply) break;
      }
      
      if (shouldReapply) {
        console.log('New email rows detected, reapplying highlights');
        applyHighlighting();
      }
    });
    
    // Start observing
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    console.log('Mutation observer set up');
  }
  
  /**
   * Listen for messages from page world script
   */
  window.addEventListener('message', (event) => {
    // Only accept messages from same origin
    if (event.source !== window) {
      return;
    }
    
    if (event.data.type === 'GMAILHL_PAGE_READY') {
      console.log('Page world script ready');
      applyHighlighting();
    }
  });
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
})();
