/** SMS OTP & Email Magic-Link/OTP provider abstraction. */
import { env } from '../config/env.js';

export interface NotificationProvider {
  sendOtpSms(phone: string, code: string, locale: 'mr' | 'en'): Promise<void>;
  sendOtpEmail(email: string, code: string, locale: 'mr' | 'en'): Promise<void>;
}

class ConsoleNotificationProvider implements NotificationProvider {
  async sendOtpSms(phone: string, code: string, locale: 'mr' | 'en'): Promise<void> {
    const body =
      locale === 'mr'
        ? `[साथ] तुमचा लॉगिन OTP कोड: ${code} (१० मिनिटे वैध)`
        : `[Saath] Your login OTP code is: ${code} (valid for 10 min)`;
    if (env.NODE_ENV !== 'test') {
      console.info(`[SMS:${env.SMS_PROVIDER}] -> ${phone}: ${body}`);
    }
  }

  async sendOtpEmail(email: string, code: string, locale: 'mr' | 'en'): Promise<void> {
    const body =
      locale === 'mr'
        ? `[साथ] प्रवेश करण्यासाठी कोड: ${code}`
        : `[Saath] Your sign-in code is: ${code}`;
    if (env.NODE_ENV !== 'test') {
      console.info(`[EMAIL:${env.EMAIL_PROVIDER}] -> ${email}: ${body}`);
    }
  }
}

export const notificationService: NotificationProvider = new ConsoleNotificationProvider();
