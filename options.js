/**
 * Options Page Script for GmailHL Local
 * Handles settings UI interactions
 */

(function() {
  'use strict';
  
  let currentSettings = null;
  
  /**
   * Initialize options page
   */
  async function init() {
    console.log('Options page initializing...');
    
    try {
      // Load current settings
      await loadSettings();
      
      // Set up event listeners
      setupEventListeners();
      
      // Render domain and recipient lists
      renderDomainList();
      renderRecipientList();
      
      console.log('Options page initialized');
    } catch (error) {
      console.error('Error initializing options page:', error);
      showNotification('Error loading settings', 'error');
    }
  }
  
  /**
   * Load settings from storage
   */
  async function loadSettings() {
    currentSettings = await LocalConfig.getSettings();
    console.log('Settings loaded:', currentSettings);
    
    // Populate form fields
    document.getElementById('enabled').checked = currentSettings.enabled;
    
    // Basic colors
    document.getElementById('unread-enabled').checked = currentSettings.colors.unread.enabled;
    document.getElementById('unread-color').value = currentSettings.colors.unread.color;
    
    document.getElementById('mouseover-enabled').checked = currentSettings.colors.mouseover.enabled;
    document.getElementById('mouseover-color').value = currentSettings.colors.mouseover.color;
    
    document.getElementById('selected-enabled').checked = currentSettings.colors.selected.enabled;
    document.getElementById('selected-color').value = currentSettings.colors.selected.color;
    
    // Recipient-based colors
    document.getElementById('to-enabled').checked = currentSettings.colors.to.enabled;
    document.getElementById('to-color').value = currentSettings.colors.to.color;
    
    document.getElementById('cc-enabled').checked = currentSettings.colors.cc.enabled;
    document.getElementById('cc-color').value = currentSettings.colors.cc.color;
    
    document.getElementById('bcc-enabled').checked = currentSettings.colors.bcc.enabled;
    document.getElementById('bcc-color').value = currentSettings.colors.bcc.color;
  }
  
  /**
   * Save settings to storage
   */
  async function saveSettings() {
    try {
      await LocalConfig.saveSettings(currentSettings);
      showNotification('Settings saved successfully!', 'success');
    } catch (error) {
      console.error('Error saving settings:', error);
      showNotification('Error saving settings', 'error');
    }
  }
  
  /**
   * Set up event listeners
   */
  function setupEventListeners() {
    // Main enable/disable toggle
    document.getElementById('enabled').addEventListener('change', (e) => {
      currentSettings.enabled = e.target.checked;
      saveSettings();
    });
    
    // Basic color settings
    setupColorListener('unread');
    setupColorListener('mouseover');
    setupColorListener('selected');
    setupColorListener('to');
    setupColorListener('cc');
    setupColorListener('bcc');
    
    // Domain management
    document.getElementById('add-domain-btn').addEventListener('click', addDomain);
    document.getElementById('new-domain').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        addDomain();
      }
    });
    
    // Recipient management
    document.getElementById('add-recipient-btn').addEventListener('click', addRecipient);
    document.getElementById('new-recipient').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        addRecipient();
      }
    });
    
    // Import/Export
    document.getElementById('export-btn').addEventListener('click', exportSettings);
    document.getElementById('import-btn').addEventListener('click', () => {
      document.getElementById('import-file').click();
    });
    document.getElementById('import-file').addEventListener('change', importSettings);
    document.getElementById('reset-btn').addEventListener('click', resetSettings);
  }
  
  /**
   * Set up color and toggle listeners for a setting
   */
  function setupColorListener(name) {
    const enabledCheckbox = document.getElementById(`${name}-enabled`);
    const colorInput = document.getElementById(`${name}-color`);
    
    if (enabledCheckbox) {
      enabledCheckbox.addEventListener('change', (e) => {
        currentSettings.colors[name].enabled = e.target.checked;
        saveSettings();
      });
    }
    
    if (colorInput) {
      colorInput.addEventListener('change', (e) => {
        currentSettings.colors[name].color = e.target.value;
        saveSettings();
      });
    }
  }
  
  /**
   * Render domain list
   */
  function renderDomainList() {
    const container = document.getElementById('domain-list');
    container.innerHTML = '';
    
    if (!currentSettings.domains || currentSettings.domains.length === 0) {
      container.innerHTML = '<p class="empty-message">No domain rules configured</p>';
      return;
    }
    
    currentSettings.domains.forEach(domain => {
      const ruleItem = createRuleItem(
        domain.domain,
        domain.color,
        domain.enabled,
        domain.id,
        'domain'
      );
      container.appendChild(ruleItem);
    });
  }
  
  /**
   * Render recipient list
   */
  function renderRecipientList() {
    const container = document.getElementById('recipient-list');
    container.innerHTML = '';
    
    if (!currentSettings.recipients || currentSettings.recipients.length === 0) {
      container.innerHTML = '<p class="empty-message">No email address rules configured</p>';
      return;
    }
    
    currentSettings.recipients.forEach(recipient => {
      const ruleItem = createRuleItem(
        recipient.email,
        recipient.color,
        recipient.enabled,
        recipient.id,
        'recipient'
      );
      container.appendChild(ruleItem);
    });
  }
  
  /**
   * Create a rule item element
   */
  function createRuleItem(value, color, enabled, id, type) {
    const div = document.createElement('div');
    div.className = 'rule-item';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = enabled;
    checkbox.className = 'rule-checkbox';
    checkbox.addEventListener('change', (e) => {
      toggleRule(id, type, e.target.checked);
    });
    
    const colorInput = document.createElement('input');
    colorInput.type = 'color';
    colorInput.value = color;
    colorInput.className = 'rule-color';
    colorInput.addEventListener('change', (e) => {
      updateRuleColor(id, type, e.target.value);
    });
    
    const label = document.createElement('span');
    label.className = 'rule-label';
    label.textContent = value;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn btn-danger btn-small';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => {
      deleteRule(id, type);
    });
    
    div.appendChild(checkbox);
    div.appendChild(colorInput);
    div.appendChild(label);
    div.appendChild(deleteBtn);
    
    return div;
  }
  
  /**
   * Add domain rule
   */
  async function addDomain() {
    const input = document.getElementById('new-domain');
    const colorInput = document.getElementById('new-domain-color');
    const domain = input.value.trim().toLowerCase();
    
    if (!domain) {
      showNotification('Please enter a domain', 'error');
      return;
    }
    
    // Validate domain format
    if (!isValidDomain(domain)) {
      showNotification('Please enter a valid domain (e.g., example.com)', 'error');
      return;
    }
    
    // Check for duplicates
    if (currentSettings.domains.some(d => d.domain === domain)) {
      showNotification('This domain already exists', 'error');
      return;
    }
    
    try {
      await LocalConfig.addDomain(domain, colorInput.value);
      await loadSettings();
      renderDomainList();
      
      input.value = '';
      colorInput.value = '#e8f5e9';
      
      showNotification('Domain added successfully', 'success');
    } catch (error) {
      console.error('Error adding domain:', error);
      showNotification('Error adding domain', 'error');
    }
  }
  
  /**
   * Add recipient rule
   */
  async function addRecipient() {
    const input = document.getElementById('new-recipient');
    const colorInput = document.getElementById('new-recipient-color');
    const email = input.value.trim().toLowerCase();
    
    if (!email) {
      showNotification('Please enter an email address', 'error');
      return;
    }
    
    // Validate email format
    if (!isValidEmail(email)) {
      showNotification('Please enter a valid email address', 'error');
      return;
    }
    
    // Check for duplicates
    if (currentSettings.recipients.some(r => r.email === email)) {
      showNotification('This email address already exists', 'error');
      return;
    }
    
    try {
      await LocalConfig.addRecipient(email, colorInput.value);
      await loadSettings();
      renderRecipientList();
      
      input.value = '';
      colorInput.value = '#fff9c4';
      
      showNotification('Email address added successfully', 'success');
    } catch (error) {
      console.error('Error adding recipient:', error);
      showNotification('Error adding email address', 'error');
    }
  }
  
  /**
   * Toggle rule enabled state
   */
  async function toggleRule(id, type, enabled) {
    try {
      if (type === 'domain') {
        const domain = currentSettings.domains.find(d => d.id === id);
        if (domain) {
          domain.enabled = enabled;
        }
      } else if (type === 'recipient') {
        const recipient = currentSettings.recipients.find(r => r.id === id);
        if (recipient) {
          recipient.enabled = enabled;
        }
      }
      
      await saveSettings();
    } catch (error) {
      console.error('Error toggling rule:', error);
      showNotification('Error updating rule', 'error');
    }
  }
  
  /**
   * Update rule color
   */
  async function updateRuleColor(id, type, color) {
    try {
      if (type === 'domain') {
        const domain = currentSettings.domains.find(d => d.id === id);
        if (domain) {
          domain.color = color;
        }
      } else if (type === 'recipient') {
        const recipient = currentSettings.recipients.find(r => r.id === id);
        if (recipient) {
          recipient.color = color;
        }
      }
      
      await saveSettings();
    } catch (error) {
      console.error('Error updating rule color:', error);
      showNotification('Error updating color', 'error');
    }
  }
  
  /**
   * Delete rule
   */
  async function deleteRule(id, type) {
    if (!confirm('Are you sure you want to delete this rule?')) {
      return;
    }
    
    try {
      if (type === 'domain') {
        await LocalConfig.removeDomain(id);
      } else if (type === 'recipient') {
        await LocalConfig.removeRecipient(id);
      }
      
      await loadSettings();
      
      if (type === 'domain') {
        renderDomainList();
      } else {
        renderRecipientList();
      }
      
      showNotification('Rule deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting rule:', error);
      showNotification('Error deleting rule', 'error');
    }
  }
  
  /**
   * Export settings
   */
  async function exportSettings() {
    try {
      const jsonData = await LocalConfig.exportSettings();
      
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `gmailhl-settings-${Date.now()}.json`;
      a.click();
      
      URL.revokeObjectURL(url);
      
      showNotification('Settings exported successfully', 'success');
    } catch (error) {
      console.error('Error exporting settings:', error);
      showNotification('Error exporting settings', 'error');
    }
  }
  
  /**
   * Import settings
   */
  async function importSettings(event) {
    const file = event.target.files[0];
    
    if (!file) {
      return;
    }
    
    try {
      const text = await file.text();
      await LocalConfig.importSettings(text);
      await loadSettings();
      
      renderDomainList();
      renderRecipientList();
      
      showNotification('Settings imported successfully', 'success');
      
      // Reset file input
      event.target.value = '';
    } catch (error) {
      console.error('Error importing settings:', error);
      showNotification('Error importing settings: ' + error.message, 'error');
    }
  }
  
  /**
   * Reset settings to defaults
   */
  async function resetSettings() {
    if (!confirm('Are you sure you want to reset all settings to defaults? This cannot be undone.')) {
      return;
    }
    
    try {
      await LocalConfig.resetToDefaults();
      await loadSettings();
      
      renderDomainList();
      renderRecipientList();
      
      showNotification('Settings reset to defaults', 'success');
    } catch (error) {
      console.error('Error resetting settings:', error);
      showNotification('Error resetting settings', 'error');
    }
  }
  
  /**
   * Show notification
   */
  function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    const text = document.getElementById('notification-text');
    
    text.textContent = message;
    notification.className = `notification notification-${type}`;
    notification.style.display = 'flex';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      hideNotification();
    }, 5000);
  }
  
  /**
   * Hide notification
   */
  window.hideNotification = function() {
    const notification = document.getElementById('notification');
    notification.style.display = 'none';
  };
  
  /**
   * Validate domain format
   */
  function isValidDomain(domain) {
    const domainRegex = /^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,}$/i;
    return domainRegex.test(domain);
  }
  
  /**
   * Validate email format
   */
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
})();
