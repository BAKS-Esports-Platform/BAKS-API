export const MailerTopics = {
  RESET_PASS: 'reset_pass',
  VALIDATE_MAIL: 'validate_mail',
  WELCOME: 'welcome',
} as const;

export type EmailServiceType = (typeof MailerTopics)[keyof typeof MailerTopics];
