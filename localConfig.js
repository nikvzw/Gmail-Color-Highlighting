/**
 * Local Configuration Manager for GmailHL
 * Handles all interactions with chrome.storage.local
 */

const LocalConfig = {
  /**
   * Default configuration structure
   */
  defaults: {
    enabled: true,
    colors: {
      unread: { enabled: true, color: '#f4f7f7' },
      mouseover: { enabled: true, color: '#f4f7f7' },
      selected: { enabled: true, color: '#c2dbff' },
      to: { enabled: true, color: '#e3f2fd' },
      cc: { enabled: true, color: '#fff3e0' },
      bcc: { enabled: true, color: '#f3e5f5' }
    },
    domains: [],
    recipients: []
  },

  /**
   * Get all settings from storage
   * @returns {Promise<Object>} Settings object
   */
  async getSettings() {
    try {
      const result = await chrome.storage.local.get(null);
      
      // If no settings exist, return defaults
      if (Object.keys(result).length === 0) {
        await this.saveSettings(this.defaults);
        return this.defaults;
      }
      
      // Merge with defaults to ensure all keys exist
      return this.mergeWithDefaults(result);
    } catch (error) {
      console.error('Error getting settings:', error);
      return this.defaults;
    }
  },

  /**
   * Save settings to storage
   * @param {Object} settings - Settings object to save
   * @returns {Promise<void>}
   */
  async saveSettings(settings) {
    try {
      await chrome.storage.local.set(settings);
      console.log('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      throw error;
    }
  },

  /**
   * Update specific setting
   * @param {string} key - Setting key
   * @param {*} value - Setting value
   * @returns {Promise<void>}
   */
  async updateSetting(key, value) {
    try {
      await chrome.storage.local.set({ [key]: value });
      console.log(`Setting ${key} updated successfully`);
    } catch (error) {
      console.error(`Error updating setting ${key}:`, error);
      throw error;
    }
  },

  /**
   * Get specific setting
   * @param {string} key - Setting key
   * @returns {Promise<*>} Setting value
   */
  async getSetting(key) {
    try {
      const result = await chrome.storage.local.get(key);
      return result[key];
    } catch (error) {
      console.error(`Error getting setting ${key}:`, error);
      return null;
    }
  },

  /**
   * Reset settings to defaults
   * @returns {Promise<void>}
   */
  async resetToDefaults() {
    try {
      await chrome.storage.local.clear();
      await this.saveSettings(this.defaults);
      console.log('Settings reset to defaults');
    } catch (error) {
      console.error('Error resetting settings:', error);
      throw error;
    }
  },

  /**
   * Export settings as JSON
   * @returns {Promise<string>} JSON string of settings
   */
  async exportSettings() {
    try {
      const settings = await this.getSettings();
      return JSON.stringify(settings, null, 2);
    } catch (error) {
      console.error('Error exporting settings:', error);
      throw error;
    }
  },

  /**
   * Import settings from JSON
   * @param {string} jsonString - JSON string of settings
   * @returns {Promise<void>}
   */
  async importSettings(jsonString) {
    try {
      const settings = JSON.parse(jsonString);
      
      // Validate settings structure
      if (!this.validateSettings(settings)) {
        throw new Error('Invalid settings format');
      }
      
      await this.saveSettings(settings);
      console.log('Settings imported successfully');
    } catch (error) {
      console.error('Error importing settings:', error);
      throw error;
    }
  },

  /**
   * Validate settings structure
   * @param {Object} settings - Settings to validate
   * @returns {boolean} True if valid
   */
  validateSettings(settings) {
    if (!settings || typeof settings !== 'object') {
      return false;
    }
    
    // Check required keys
    if (typeof settings.enabled !== 'boolean') {
      return false;
    }
    
    if (!settings.colors || typeof settings.colors !== 'object') {
      return false;
    }
    
    // Validate colors structure
    const requiredColors = ['unread', 'mouseover', 'selected', 'to', 'cc', 'bcc'];
    for (const colorKey of requiredColors) {
      if (!settings.colors[colorKey] || 
          typeof settings.colors[colorKey].enabled !== 'boolean' ||
          typeof settings.colors[colorKey].color !== 'string') {
        return false;
      }
    }
    
    // Validate arrays
    if (!Array.isArray(settings.domains) || !Array.isArray(settings.recipients)) {
      return false;
    }
    
    return true;
  },

  /**
   * Merge settings with defaults
   * @param {Object} settings - Settings to merge
   * @returns {Object} Merged settings
   */
  mergeWithDefaults(settings) {
    return {
      enabled: settings.enabled !== undefined ? settings.enabled : this.defaults.enabled,
      colors: {
        ...this.defaults.colors,
        ...settings.colors
      },
      domains: settings.domains || this.defaults.domains,
      recipients: settings.recipients || this.defaults.recipients
    };
  },

  /**
   * Add domain rule
   * @param {string} domain - Domain name
   * @param {string} color - Hex color
   * @returns {Promise<void>}
   */
  async addDomain(domain, color) {
    try {
      const settings = await this.getSettings();
      settings.domains.push({
        domain: domain.toLowerCase(),
        color: color,
        enabled: true,
        id: Date.now().toString()
      });
      await this.saveSettings(settings);
    } catch (error) {
      console.error('Error adding domain:', error);
      throw error;
    }
  },

  /**
   * Remove domain rule
   * @param {string} id - Domain rule ID
   * @returns {Promise<void>}
   */
  async removeDomain(id) {
    try {
      const settings = await this.getSettings();
      settings.domains = settings.domains.filter(d => d.id !== id);
      await this.saveSettings(settings);
    } catch (error) {
      console.error('Error removing domain:', error);
      throw error;
    }
  },

  /**
   * Add recipient rule
   * @param {string} email - Email address
   * @param {string} color - Hex color
   * @returns {Promise<void>}
   */
  async addRecipient(email, color) {
    try {
      const settings = await this.getSettings();
      settings.recipients.push({
        email: email.toLowerCase(),
        color: color,
        enabled: true,
        id: Date.now().toString()
      });
      await this.saveSettings(settings);
    } catch (error) {
      console.error('Error adding recipient:', error);
      throw error;
    }
  },

  /**
   * Remove recipient rule
   * @param {string} id - Recipient rule ID
   * @returns {Promise<void>}
   */
  async removeRecipient(id) {
    try {
      const settings = await this.getSettings();
      settings.recipients = settings.recipients.filter(r => r.id !== id);
      await this.saveSettings(settings);
    } catch (error) {
      console.error('Error removing recipient:', error);
      throw error;
    }
  }
};

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LocalConfig;
}
