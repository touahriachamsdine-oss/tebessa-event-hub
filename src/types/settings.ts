
export interface SystemSettings {
  siteName: string;
  defaultEventCapacity: number;
  allowPublicSubmissions: boolean;
  notificationEmail: string; // For system notifications
  maintenanceMode: boolean;
  timezone: string;
  globalThemeColor: string; // Base theme color for UI elements
  defaultLanguage: string;

  // Security Settings
  cspDirectives: string;
  rateLimitRequests: number; // Max login attempts
  rateLimitWindowMinutes: number; // Window for rate limiting in minutes

  // SMTP Email Settings (for sending emails from the application)
  smtpHost: string;
  smtpPort: number;
  smtpUsername: string;
  smtpPassword?: string; // Password should be handled securely, this is for demo
  smtpSecure: boolean; // True for SSL/TLS
}

// Default values for system settings
export const defaultSystemSettings: SystemSettings = {
  siteName: "Tebessa College Incubator",
  defaultEventCapacity: 100,
  allowPublicSubmissions: true,
  notificationEmail: "admin@tebessaincubator.dz",
  maintenanceMode: false,
  timezone: "Africa/Algiers",
  globalThemeColor: "purple",
  defaultLanguage: "en",
  cspDirectives: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://picsum.photos https://img.freepik.com https://api.qrserver.com https://as1.ftcdn.net https://as2.ftcdn.net https://t4.ftcdn.net; connect-src 'self';",
  rateLimitRequests: 5,
  rateLimitWindowMinutes: 15,
  smtpHost: "",
  smtpPort: 587,
  smtpUsername: "",
  smtpPassword: "",
  smtpSecure: true,
};
