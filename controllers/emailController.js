import { ah } from './crud.js';
import { buildEmailHtml, getSiteBrand, sendRichMail } from '../utils/emailService.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getStatus = ah(async (_req, res) => {
  const site = await getSiteBrand();
  res.json({
    configured: Boolean(process.env.SMTP_HOST),
    from: process.env.MAIL_FROM || `${site.name} <${site.email}>`,
    notifyEmail: process.env.ADMIN_NOTIFY_EMAIL || site.email,
    site,
  });
});

export const previewEmail = ah(async (req, res) => {
  const {
    subject = 'Campaign Strategy Dispatch - MatShakti',
    badge = 'MATSHAKTI OFFICIAL',
    headline = '',
    recipientName = 'Valued Partner',
    intro = '',
    message = '',
    ctaLabel = 'Visit MatShakti Portal',
    ctaUrl = '',
    details = [],
  } = req.body || {};

  const site = await getSiteBrand();
  const html = buildEmailHtml({
    badge,
    title: headline || subject,
    recipientName,
    intro,
    messageText: message,
    details,
    ctaLabel,
    ctaUrl: ctaUrl || site.siteUrl,
    site,
  });
  res.json({ html });
});

export const sendEmail = ah(async (req, res) => {
  const {
    to = '',
    subject = '',
    badge = 'MATSHAKTI OFFICIAL',
    headline = '',
    recipientName = '',
    intro = '',
    message = '',
    ctaLabel = 'Visit MatShakti Portal',
    ctaUrl = '',
    details = [],
  } = req.body || {};

  const cleanTo = String(to).trim();
  const cleanSubject = String(subject).trim();
  const cleanMessage = String(message).trim();

  if (!EMAIL_RE.test(cleanTo)) {
    return res.status(400).json({ message: 'Please enter a valid recipient email address.' });
  }
  if (!cleanSubject) {
    return res.status(400).json({ message: 'Email subject is required.' });
  }
  if (!cleanMessage) {
    return res.status(400).json({ message: 'Email message body is required.' });
  }

  const result = await sendRichMail({
    to: cleanTo,
    subject: cleanSubject,
    text: cleanMessage,
    badge,
    title: headline || cleanSubject,
    recipientName: String(recipientName || '').trim(),
    intro: String(intro || '').trim(),
    details,
    ctaLabel,
    ctaUrl,
  });

  if (!result.ok) {
    return res.status(400).json({ message: result.reason || 'Failed to send email.' });
  }

  res.json({ message: `Branded MatShakti email sent successfully to ${cleanTo}` });
});
