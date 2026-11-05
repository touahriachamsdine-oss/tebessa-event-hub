
import type { SystemSettings } from '@/types/settings';

interface EmailConfig {
  smtpHost?: string;
  smtpPort?: number;
  smtpUsername?: string;
  // Password is not stored or used by mock service for security, but shown in config log
  smtpSecure?: boolean;
  notificationEmail?: string;
}

class MockEmailService {
  private config: EmailConfig = {};
  private isConfigured: boolean = false;

  constructor() {
    console.log("MockEmailService initialized.");
  }

  configure(settings: Pick<SystemSettings, 'smtpHost' | 'smtpPort' | 'smtpUsername' | 'smtpSecure' | 'notificationEmail' >): void {
    this.config = {
      smtpHost: settings.smtpHost,
      smtpPort: settings.smtpPort,
      smtpUsername: settings.smtpUsername,
      smtpSecure: settings.smtpSecure,
      notificationEmail: settings.notificationEmail,
    };
    this.isConfigured = true;
    console.log("MockEmailService configured with:", this.config);
    // In a real service, you'd establish a connection or validate settings here.
  }

  sendEmail(to: string, subject: string, body: string, from?: string): Promise<{success: boolean, message: string}> {
    return new Promise((resolve) => {
      console.log("Attempting to send email via MockEmailService...");
      if (!this.isConfigured || !this.config.smtpHost) {
        const errorMsg = "Email service not configured or SMTP host missing. Cannot send email.";
        console.error(errorMsg, "Current config:", this.config);
        resolve({success: false, message: errorMsg});
        return;
      }

      const sender = from || this.config.notificationEmail || "noreply@example.com";

      console.log("-----------------------------------------");
      console.log("           Mock Email Sent               ");
      console.log("-----------------------------------------");
      console.log(`From: ${sender}`);
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log("--- Body ---");
      console.log(body);
      console.log("--- End Body ---");
      console.log("SMTP Settings Used (simulated):");
      console.log(`  Host: ${this.config.smtpHost}`);
      console.log(`  Port: ${this.config.smtpPort}`);
      console.log(`  Username: ${this.config.smtpUsername}`);
      console.log(`  Secure: ${this.config.smtpSecure}`);
      console.log("-----------------------------------------");
      
      // Simulate network delay
      setTimeout(() => {
        resolve({success: true, message: `Email to ${to} with subject "${subject}" sent (simulated).`});
      }, 500);
    });
  }

  // Placeholder for future template functionality
  async sendEmailWithTemplate(to: string, templateName: string, templateParams: Record<string, string>): Promise<{success: boolean, message: string}> {
    console.log(`Mock sending email with template: ${templateName} to ${to} with params:`, templateParams);
    // In a real app, this would fetch the template, render it with params, then call sendEmail
    const subject = `Notification: ${templateName}`;
    const body = `This is a mock email for template "${templateName}".\nParams: ${JSON.stringify(templateParams, null, 2)}`;
    return this.sendEmail(to, subject, body);
  }
}

export const emailService = new MockEmailService();
