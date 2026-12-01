import Setting from '../models/Setting.js';
import { ah } from './crud.js';
import {
  buildEmailHtml,
  getEmailConfig,
  getSiteBrand,
  sendRichMail,
  verifyEmailConnection,
} from '../utils/emailService.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getStatus = ah(async (_req, res) => {
  const cfg = await getEmailConfig();
  res.json({
    configured: cfg.configured,
    provider: cfg.provider,
    from: cfg.from,
    senderName: cfg.senderName,
    senderEmail: cfg.senderEmail,
    notifyEmail: cfg.notifyEmail,
    smtpHost: cfg.smtpHost,
    smtpPort: cfg.smtpPort,
    smtpUser: cfg.smtpUser,
    hasPassword: Boolean(cfg.smtpPass),
    hasApiKey: Boolean(cfg.apiKey),
    webhookUrl: cfg.webhookUrl,
    site: cfg.site,
  });
});

export const saveConfig = ah(async (req, res) => {
  const existingDoc = await Setting.findOne({ key: 'email_config' }).lean();
  const prev = existingDoc?.value || {};
  const b = req.body || {};

  const provider = ['smtp', 'brevo', 'resend', 'webhook'].includes(b.provider) ? b.provider : (prev.provider || 'smtp');
  const nextVal = {
    provider,
    senderName: String(b.senderName || prev.senderName || 'MatShakti').trim(),
    senderEmail: String(b.senderEmail || prev.senderEmail || '').trim(),
    notifyEmail: String(b.notifyEmail || prev.notifyEmail || '').trim(),
    smtpHost: String(b.smtpHost ?? prev.smtpHost ?? '').trim(),
    smtpPort: Number(b.smtpPort || prev.smtpPort || 587),
    smtpUser: String(b.smtpUser ?? prev.smtpUser ?? '').trim(),
    smtpPass: String(b.smtpPass || '').trim() || prev.smtpPass || '',
    apiKey: String(b.apiKey || '').trim() || prev.apiKey || '',
    webhookUrl: String(b.webhookUrl ?? prev.webhookUrl ?? '').trim(),
  };

  await Setting.findOneAndUpdate(
    { key: 'email_config' },
    { value: nextVal },
    { upsert: true, new: true }
  );

  const cfg = await getEmailConfig();
  res.json({
    message: 'MatShakti email configuration saved successfully!',
    configured: cfg.configured,
    provider: cfg.provider,
    from: cfg.from,
    senderName: cfg.senderName,
    senderEmail: cfg.senderEmail,
    notifyEmail: cfg.notifyEmail,
    smtpHost: cfg.smtpHost,
    smtpPort: cfg.smtpPort,
    smtpUser: cfg.smtpUser,
    hasPassword: Boolean(cfg.smtpPass),
    hasApiKey: Boolean(cfg.apiKey),
    webhookUrl: cfg.webhookUrl,
  });
});

export const verifyStatus = ah(async (_req, res) => {
  const result = await verifyEmailConnection();
  if (!result.ok) {
    return res.status(400).json({ message: result.reason });
  }
  res.json({ message: result.message });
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
