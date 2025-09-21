export interface EmailContent {
  subject: string;
  html: string;
}

export interface EmailTemplates {
  passwordReset: (name: string, url: string, appName: string) => EmailContent;
  emailVerification: (name: string, url: string, appName: string) => EmailContent;
}

export interface EmailService {
  sendEmail: (options: { 
    to: string; 
    subject: string; 
    html: string; 
    from: string 
  }) => Promise<void>;
  emailTemplates: EmailTemplates;
}

export interface EmailConfig {
  smtp: {
    from: string;
    // Add other SMTP configuration options as needed
  };
  appName: string;
}
