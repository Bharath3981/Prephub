import { logger } from "../utils/util.logger.js";

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

/** What the app knows about sending email. SMTP or SES implementations plug in here later. */
export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

/** Development sender: prints the email to the server log instead of sending it. */
class LogEmailSender implements EmailSender {
  async send(message: EmailMessage): Promise<void> {
    logger.info(
      { to: message.to, subject: message.subject },
      `EMAIL (not sent, EMAIL_PROVIDER=log)\n${message.text}`,
    );
  }
}

// When a real provider is added, choose it here from env.EMAIL_PROVIDER.
export const emailSender: EmailSender = new LogEmailSender();
