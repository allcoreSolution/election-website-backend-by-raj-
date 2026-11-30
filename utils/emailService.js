import nodemailer from 'nodemailer';

let transporter;
const getTransporter = () => {
  if (!process.env.SMTP_HOST) return null;
  transporter ||= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
};

export async function sendMail(to, subject, text) {
  const t = getTransporter();
  if (!t || !to) return false; // email not configured: skip silently
  try {
    await t.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
    return true;
  } catch (e) {
    console.error('Email failed:', e.message);
    return false;
  }
}
export const notifyAdmin = (subject, text) => sendMail(process.env.ADMIN_NOTIFY_EMAIL, subject, text);
