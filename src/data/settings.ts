
import type { SystemSettings } from '@/types/settings';
import { defaultSystemSettings } from '@/types/settings';
import { emailService } from '@/services/emailService';

const SYSTEM_SETTINGS_STORAGE_KEY = 'appSystemSettings';

export const getSystemSettings = (): SystemSettings => {
  if (typeof window !== 'undefined') {
    const storedSettings = localStorage.getItem(SYSTEM_SETTINGS_STORAGE_KEY);
    if (storedSettings) {
      try {
        const parsedSettings = JSON.parse(storedSettings) as SystemSettings;
        // Ensure all default keys are present, merge if necessary
        return { ...defaultSystemSettings, ...parsedSettings };
      } catch (e) {
        console.error("Failed to parse system settings from localStorage", e);
        // Fallback to default settings if localStorage is corrupt
        localStorage.setItem(SYSTEM_SETTINGS_STORAGE_KEY, JSON.stringify(defaultSystemSettings));
        return { ...defaultSystemSettings };
      }
    } else {
      // Initialize localStorage with default settings if not found
      localStorage.setItem(SYSTEM_SETTINGS_STORAGE_KEY, JSON.stringify(defaultSystemSettings));
      return { ...defaultSystemSettings };
    }
  }
  // Fallback for server-side rendering or if window is not defined
  return { ...defaultSystemSettings };
};

export const saveSystemSettings = (settings: SystemSettings): void => {
  if (typeof window !== 'undefined') {
    // WARNING: Storing sensitive data like SMTP passwords in localStorage is insecure for production.
    // This is for demonstration purposes only. In a real application, handle sensitive data server-side.
    if (settings.smtpPassword) {
      console.warn("SECURITY WARNING: Storing SMTP password in localStorage. This is not secure for production.");
    }
    localStorage.setItem(SYSTEM_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    
    // Configure the mock email service with the new settings
    emailService.configure(settings);

    // Dispatch a custom event if other parts of the app need to react to settings updates
    window.dispatchEvent(new CustomEvent('systemSettingsUpdated'));
    console.log("System settings saved (simulated) and email service configured:", settings);
  }
};

// Initialize email service with currently stored or default settings on load
if (typeof window !== 'undefined') {
  emailService.configure(getSystemSettings());
}
