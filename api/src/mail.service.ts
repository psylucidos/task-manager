import * as nodemailer from 'nodemailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {
  private transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: 465,
    secure: true,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  async sendConfirmationEmail(to: string, token: string) {
    const confirmationUrl = `${process.env.FRONTEND_URL}/auth/confirm?token=${token}`;
    try {
      await this.transporter.sendMail({
        from: `"Task Manager" <${process.env.MAIL_USER}>`,
        to,
        subject: 'Confirm Your Email',
        html: `<p>Click <a href="${confirmationUrl}">here</a> to confirm your email.</p>`,
      });
    } catch (e) {
      console.error(e);
    }
  }

  async sendPasswordResetEmail(to: string, token: string) {
    const resetUrl = `${process.env.FRONTEND_URL}/auth/reset?token=${token}`;
    try {
      await this.transporter.sendMail({
        from: `"Task Manager" <${process.env.MAIL_USER}>`,
        to,
        subject: 'Reset Your Password',
        html: `<p>Click <a href="${resetUrl}">here</a> to reset your password.</p>`,
      });
    } catch (e) {
      console.error(e);
    }
  }

  async sendBugReport(bugContent: string, userEmail: string) {
    try {
      await this.transporter.sendMail({
        from: `"Task Manager" <${process.env.MAIL_USER}>`,
        to: process.env.ADMIN_EMAIL,
        subject: 'Feedback',
        html: `<h4>New Bug Report at ${new Date().toJSON()} GMT from User: ${userEmail}</h4><p>${bugContent.replace(/\n/g, '<br />')}</p>`,
      });
    } catch(e) {
      console.error(e);
    }
  }

  async sendFeedback(feedBackContent: string, userEmail: string) {
    try {
      await this.transporter.sendMail({
        from: `"Task Manager" <${process.env.MAIL_USER}>`,
        to: process.env.ADMIN_EMAIL,
        subject: 'Bug Report',
        html: `<h4>New Feedback at ${new Date().toJSON()} GMT from User: ${userEmail}</h4><p>${feedBackContent.replace(/\n/g, '<br />')}</p>`,
      });
    } catch(e) {
      console.error(e);
    }
  }
}