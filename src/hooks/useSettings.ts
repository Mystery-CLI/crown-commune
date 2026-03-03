import { useState, useEffect } from "react";

export interface SettingsState {
  soundEnabled: boolean;
  notifications: boolean;
  showOnlineStatus: boolean;
  darkMode: boolean;
  autoJoinChannels: boolean;
  showTypingIndicators: boolean;
}

export const DEFAULT_SETTINGS: SettingsState = {
  soundEnabled: true,
  notifications: true,
  showOnlineStatus: true,
  darkMode: false,
  autoJoinChannels: true,
  showTypingIndicators: true,
};

const SETTINGS_KEY = 'kingdom-chat-settings';

export function useSettings() {
  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(SETTINGS_KEY);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  // Apply dark mode when setting changes
  useEffect(() => {
    if (import.meta.env.DEV) {
      console.log('🎨 Dark mode setting:', settings.darkMode);
      console.log('📄 HTML classList:', document.documentElement.classList.toString());
    }
    
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
      if (import.meta.env.DEV) {
        console.log('✅ Added dark class');
      }
    } else {
      document.documentElement.classList.remove('dark');
      if (import.meta.env.DEV) {
        console.log('❌ Removed dark class');
      }
    }
    
    if (import.meta.env.DEV) {
      console.log('📄 HTML classList after:', document.documentElement.classList.toString());
    }
  }, [settings.darkMode]);

  // Listen for storage changes (when settings are updated in another tab or component)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === SETTINGS_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        } catch (error) {
          if (import.meta.env.DEV) {
            console.error('Error parsing settings from storage event:', error);
          }
        }
      }
    };

    // Also listen for custom event for same-tab updates
    const handleSettingsUpdate = ((e: CustomEvent) => {
      setSettings(e.detail);
    }) as EventListener;

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('settings-updated', handleSettingsUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('settings-updated', handleSettingsUpdate);
    };
  }, []);

  const updateSettings = (newSettings: Partial<SettingsState>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
      // Dispatch custom event for same-tab updates
      window.dispatchEvent(new CustomEvent('settings-updated', { detail: updated }));
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error saving settings:', error);
      }
    }
  };

  const saveSettings = (newSettings: SettingsState) => {
    setSettings(newSettings);
    
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
      // Dispatch custom event for same-tab updates
      window.dispatchEvent(new CustomEvent('settings-updated', { detail: newSettings }));
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error saving settings:', error);
      }
      throw error;
    }
  };

  return {
    settings,
    updateSettings,
    saveSettings
  };
}
