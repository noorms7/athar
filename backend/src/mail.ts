import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private log = new Logger('Mail');
  private tx = process.env.SMTP_HOST
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: +(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      })
    : null;

  /** Never throws: a mail failure must not break a form submission. */
  async send(to: string, subject: string, text: string) {
    if (!to) return;
    subject = subject.replace(/[\r\n]+/g, ' ');
    if (!this.tx) { this.log.warn(`[SMTP غير مُعدّ] إلى: ${to} | ${subject}\n${text}`); return; }
    try { await this.tx.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text }); }
    catch (e) { this.log.error('فشل إرسال الإيميل: ' + (e as Error).message); }
  }
  notify(subject: string, text: string) { return this.send(process.env.NOTIFY_EMAIL || '', subject, text); }
}
