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
    await this.transporter.sendMail({
      from: `"Task Manager" <${process.env.MAIL_USER}>`,
      to,
      subject: 'Confirm Your Email',
      html: `<p>Click <a href="${confirmationUrl}">here</a> to confirm your email.</p>`,
    });
  }
}