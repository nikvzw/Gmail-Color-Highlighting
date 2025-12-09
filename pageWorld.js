/**
 * Page World Script for GmailHL Local
 * Runs in Gmail's page context and manipulates the DOM
 */

(function() {
  'use strict';
  
  console.log('GmailHL Local page world script loaded');
  
  let currentSettings = null;
  const HIGHLIGHT_CLASS = 'gmailhl-highlighted';
  const STYLE_ID = 'gmailhl-styles';
  
  /**
   * Initialize page world script
   */
  function init() {
    // Listen for messages from content script
    window.addEventListener('message', handleMessage);
    
    // Notify content script that we're ready
    window.postMessage({
      type: 'GMAILHL_PAGE_READY'
    }, '*');
    
    console.log('Page world script initialized');
  }
  
  /**
   * Handle messages from content script
   */
  function handleMessage(event) {
    // Only accept messages from same window
    if (event.source !== window) {
      return;
    }
    
    const message = event.data;
    
    switch (message.type) {
      case 'GMAILHL_UPDATE_CONFIG':
        currentSettings = message.settings;
        console.log('Received settings update:', currentSettings);
        applyHighlights();
        break;
        
      case 'GMAILHL_REMOVE_HIGHLIGHTS':
        removeHighlights();
        break;
    }
  }
  
  /**
   * Apply highlights to email rows
   */
  function applyHighlights() {
    if (!currentSettings || !currentSettings.enabled) {
      removeHighlights();
      return;
    }
    
    // Inject CSS styles
    injectStyles();
    
    // Find all email rows
    const emailRows = document.querySelectorAll('tr[role="row"]');
    console.log(`Found ${emailRows.length} email rows`);
    
    emailRows.forEach(row => {
      highlightRow(row);
    });
  }
  
  /**
   * Highlight a single email row
   */
  function highlightRow(row) {
    if (!row || !currentSettings) {
      return;
    }
    
    // Remove existing highlight
    row.style.backgroundColor = '';
    row.classList.remove(HIGHLIGHT_CLASS);
    
    try {
      // Get email data from row
      const emailData = extractEmailData(row);
      
      if (!emailData) {
        return;
      }
      
      // Determine highlight color based on rules
      const color = determineHighlightColor(emailData, row);
      
      if (color) {
        row.style.backgroundColor = color;
        row.classList.add(HIGHLIGHT_CLASS);
      }
    } catch (error) {
      console.error('Error highlighting row:', error);
    }
  }
  
  /**
   * Extract email data from row
   */
  function extractEmailData(row) {
    try {
      // Check if row is unread
      const isUnread = row.classList.contains('zE') || 
                       row.querySelector('.zE') !== null ||
                       row.querySelector('span[email]')?.closest('tr')?.classList.contains('zE');
      
      // Extract sender email
      const emailSpan = row.querySelector('span[email]');
      const senderEmail = emailSpan ? emailSpan.getAttribute('email') : null;
      
      // Extract sender name
      const nameElement = row.querySelector('.yW span[email]') || 
                          row.querySelector('.yP span[email]');
      const senderName = nameElement ? nameElement.getAttribute('name') : null;
      
      // Check if email is to/cc/bcc current user
      // Gmail adds specific classes or attributes for this
      const isToMe = row.querySelector('.cXIaHb')?.textContent?.includes('to me') ||
                     row.querySelector('[aria-label*="to me"]') !== null;
      
      const isCcMe = row.querySelector('.cXIaHb')?.textContent?.includes('cc me') ||
                     row.querySelector('[aria-label*="cc me"]') !== null;
      
      const isBccMe = row.querySelector('.cXIaHb')?.textContent?.includes('bcc me') ||
                      row.querySelector('[aria-label*="bcc me"]') !== null;
      
      return {
        isUnread,
        senderEmail,
        senderName,
        isToMe,
        isCcMe,
        isBccMe
      };
    } catch (error) {
      console.error('Error extracting email data:', error);
      return null;
    }
  }
  
  /**
   * Determine highlight color based on rules
   */
  function determineHighlightColor(emailData, row) {
    if (!currentSettings || !emailData) {
      return null;
    }
    
    const { colors, domains, recipients } = currentSettings;
    
    // Priority order:
    // 1. Specific recipient rules
    // 2. Domain rules
    // 3. To/Cc/Bcc rules
    // 4. Unread rule
    // 5. Selected/mouseover (handled by CSS)
    
    // Check recipient rules
    if (emailData.senderEmail && recipients && recipients.length > 0) {
      const recipientRule = recipients.find(r => 
        r.enabled && 
        r.email.toLowerCase() === emailData.senderEmail.toLowerCase()
      );
      
      if (recipientRule) {
        return recipientRule.color;
      }
    }
    
    // Check domain rules
    if (emailData.senderEmail && domains && domains.length > 0) {
      const emailDomain = emailData.senderEmail.split('@')[1];
      
      if (emailDomain) {
        const domainRule = domains.find(d => 
          d.enabled && 
          emailDomain.toLowerCase().includes(d.domain.toLowerCase())
        );
        
        if (domainRule) {
          return domainRule.color;
        }
      }
    }
    
    // Check To/Cc/Bcc rules
    if (emailData.isBccMe && colors.bcc && colors.bcc.enabled) {
      return colors.bcc.color;
    }
    
    if (emailData.isCcMe && colors.cc && colors.cc.enabled) {
      return colors.cc.color;
    }
    
    if (emailData.isToMe && colors.to && colors.to.enabled) {
      return colors.to.color;
    }
    
    // Check unread rule
    if (emailData.isUnread && colors.unread && colors.unread.enabled) {
      return colors.unread.color;
    }
    
    return null;
  }
  
  /**
   * Inject CSS styles for hover and selected states
   */
  function injectStyles() {
    // Remove existing styles
    const existingStyle = document.getElementById(STYLE_ID);
    if (existingStyle) {
      existingStyle.remove();
    }
    
    if (!currentSettings || !currentSettings.enabled) {
      return;
    }
    
    const { colors } = currentSettings;
    
    // Build CSS
    let css = `
      /* GmailHL Local Styles */
    `;
    
    // Mouseover color
    if (colors.mouseover && colors.mouseover.enabled) {
      css += `
      tr[role="row"].${HIGHLIGHT_CLASS}:hover {
        background-color: ${colors.mouseover.color} !important;
      }
      `;
    }
    
    // Selected color
    if (colors.selected && colors.selected.enabled) {
      css += `
      tr[role="row"].${HIGHLIGHT_CLASS}.x7 {
        background-color: ${colors.selected.color} !important;
      }
      tr[role="row"].${HIGHLIGHT_CLASS}[aria-selected="true"] {
        background-color: ${colors.selected.color} !important;
      }
      `;
    }
    
    // Create and inject style element
    const styleElement = document.createElement('style');
    styleElement.id = STYLE_ID;
    styleElement.textContent = css;
    document.head.appendChild(styleElement);
    
    console.log('Styles injected');
  }
  
  /**
   * Remove all highlights
   */
  function removeHighlights() {
    // Remove highlight class and inline styles
    const highlightedRows = document.querySelectorAll(`.${HIGHLIGHT_CLASS}`);
    highlightedRows.forEach(row => {
      row.style.backgroundColor = '';
      row.classList.remove(HIGHLIGHT_CLASS);
    });
    
    // Remove injected styles
    const styleElement = document.getElementById(STYLE_ID);
    if (styleElement) {
      styleElement.remove();
    }
    
    console.log('Highlights removed');
  }
  
  // Initialize
  init();
  
})();
