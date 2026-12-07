import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) {
    if (env.NODE_ENV !== 'test') {
      console.info(`[Mail:DevFallback] Password reset link for ${to}: ${resetUrl}`);
    }
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to,
    subject: 'Mini Car World — Reset Your Password',
    text: `You requested a password reset. Open this single-use link within 30 minutes:\n${resetUrl}`,
    html: `<p>You requested a password reset for Mini Car World.</p><p><a href="${resetUrl}">Reset Password</a> (valid for 30 minutes).</p>`,
  });
}
