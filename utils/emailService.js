import nodemailer from 'nodemailer';
import Setting from '../models/Setting.js';

const sanitizeBrand = (str = '') =>
  String(str).replace(/janmat360/gi, (m) => (m[0] === 'J' ? 'MatShakti' : 'matshakti'));

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function getEmailConfig() {
  let dbCfg = {};
  try {
    const doc = await Setting.findOne({ key: 'email_config' }).lean();
    if (doc?.value && typeof doc.value === 'object') dbCfg = doc.value;
  } catch {
    // Ignore DB errors in fallback contexts
  }

  const site = await getSiteBrand();
  const envFrom = process.env.MAIL_FROM ? sanitizeBrand(process.env.MAIL_FROM) : '';
  const envNotify = process.env.ADMIN_NOTIFY_EMAIL ? sanitizeBrand(process.env.ADMIN_NOTIFY_EMAIL) : '';

  const smtpHost = (dbCfg.smtpHost ?? process.env.SMTP_HOST ?? '').trim();
  const smtpPort = Number(dbCfg.smtpPort || process.env.SMTP_PORT) || 587;
  const smtpUser = (dbCfg.smtpUser ?? process.env.SMTP_USER ?? '').trim();
  const smtpPass = dbCfg.smtpPass || process.env.SMTP_PASS || '';
  const apiKey = dbCfg.apiKey || process.env.RESEND_API_KEY || process.env.BREVO_API_KEY || '';
  const webhookUrl = (dbCfg.webhookUrl ?? process.env.EMAIL_WEBHOOK_URL ?? '').trim();

  let provider = dbCfg.provider || '';
  if (!provider) {
    if (process.env.RESEND_API_KEY) provider = 'resend';
    else if (process.env.BREVO_API_KEY) provider = 'brevo';
    else if (webhookUrl) provider = 'webhook';
    else provider = 'smtp';
  }

  const senderName = (dbCfg.senderName || site.name || 'MatShakti').trim();
  const senderEmail = (dbCfg.senderEmail || smtpUser || site.email || 'info@matshakti.in').trim();
  const notifyEmail = (dbCfg.notifyEmail || site.email || envNotify || senderEmail).trim();
  const from = dbCfg.senderEmail
    ? `${senderName} <${senderEmail}>`
    : (envFrom && !envFrom.includes('janmat360') ? envFrom : `${senderName} <${senderEmail}>`);

  const configured =
    (provider === 'smtp' && Boolean(smtpHost && smtpUser && smtpPass)) ||
    (provider === 'resend' && Boolean(apiKey)) ||
    (provider === 'brevo' && Boolean(apiKey)) ||
    (provider === 'webhook' && Boolean(webhookUrl));

  return {
    provider,
    senderName,
    senderEmail,
    notifyEmail,
    from,
    smtpHost,
    smtpPort,
    smtpUser,
    smtpPass,
    apiKey,
    webhookUrl,
    configured,
    site,
  };
}

export async function getSiteBrand() {
  const isProd = process.env.NODE_ENV === 'production';
  const rawEnvUrl = (process.env.CLIENT_URL || '').split(',')[0].trim().replace(/\/+$/, '');
  const prodDefault = 'https://election-website-frontend-by-raj-gqrj.onrender.com';
  const siteUrl = isProd && (!rawEnvUrl || rawEnvUrl.includes('localhost') || rawEnvUrl.includes('127.0.0.1'))
    ? prodDefault
    : (rawEnvUrl || prodDefault);

  let dbSite = {};
  try {
    const doc = await Setting.findOne({ key: 'site' }).lean();
    if (doc?.value && typeof doc.value === 'object') dbSite = doc.value;
  } catch {
    // Ignore DB lookup errors in fallback/test contexts
  }

  return {
    name: dbSite.name || 'MatShakti',
    subname: dbSite.subname || 'Strategy • Connect • Empower',
    tagline: dbSite.tagline || 'सशक्त भारत, सशक्त लोकतंत्र',
    phone: dbSite.phone || '+91 98765 43210',
    email: dbSite.email || 'info@matshakti.in',
    address: dbSite.address || 'New Delhi, India',
    siteUrl,
  };
}

export function buildEmailHtml({
  badge = 'MATSHAKTI DISPATCH',
  title = 'MatShakti Notification',
  recipientName = '',
  intro = '',
  messageText = '',
  details = [],
  ctaLabel = '',
  ctaUrl = '',
  site = {},
}) {
  const brandName = escapeHtml(site.name || 'MatShakti');
  const subname = escapeHtml(site.subname || 'Strategy • Connect • Empower');
  const tagline = escapeHtml(site.tagline || 'सशक्त भारत, सशक्त लोकतंत्र');
  const phone = escapeHtml(site.phone || '+91 98765 43210');
  const email = escapeHtml(site.email || 'info@matshakti.in');
  const address = escapeHtml(site.address || 'New Delhi, India');
  const baseUrl = site.siteUrl || 'https://election-website-frontend-by-raj-gqrj.onrender.com';

  const safeBadge = escapeHtml(badge);
  const safeTitle = escapeHtml(title);
  const safeRecipient = escapeHtml(recipientName);
  const safeIntro = escapeHtml(intro);
  const formattedMessage = escapeHtml(messageText).replace(/\r?\n/g, '<br />');

  const safeDetails = Array.isArray(details)
    ? details.filter((d) => d && d.label && d.value !== undefined && d.value !== null && String(d.value).trim() !== '')
    : [];

  const detailsRowsHtml = safeDetails.length > 0
    ? `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin: 22px 0; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; border-collapse: separate; border-spacing: 0;">
        <tr>
          <td colspan="2" style="background-color: #0B2345; color: #ffffff; padding: 10px 16px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;">
            Submission &amp; Dispatch Summary
          </td>
        </tr>
        ${safeDetails.map((d, idx) => `
          <tr style="background-color: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
            <td style="padding: 11px 16px; font-size: 13px; font-weight: 600; color: #475569; width: 34%; border-top: 1px solid #e2e8f0; vertical-align: top;">
              ${escapeHtml(d.label)}
            </td>
            <td style="padding: 11px 16px; font-size: 13px; color: #0f172a; border-top: 1px solid #e2e8f0; vertical-align: top; word-break: break-word;">
              ${escapeHtml(String(d.value)).replace(/\r?\n/g, '<br />')}
            </td>
          </tr>
        `).join('')}
      </table>
    `
    : '';

  const safeCtaUrl = ctaUrl ? escapeHtml(ctaUrl) : '';
  const safeCtaLabel = ctaLabel ? escapeHtml(ctaLabel) : '';
  const ctaHtml = safeCtaUrl && safeCtaLabel
    ? `
      <table role="presentation" cellspacing="0" cellpadding="0" style="margin: 26px 0 8px;">
        <tr>
          <td align="center" style="border-radius: 10px; background-color: #F47712;">
            <a href="${safeCtaUrl}" target="_blank" style="display: inline-block; padding: 13px 28px; font-size: 14px; font-weight: 700; color: #ffffff; text-decoration: none; border-radius: 10px;">
              ${safeCtaLabel} &rarr;
            </a>
          </td>
        </tr>
      </table>
    `
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} | ${brandName}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #eef2f7; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #17243A; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #eef2f7; padding: 28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 620px; background-color: #ffffff; border-radius: 18px; overflow: hidden; border: 1px solid #dbe4f0; box-shadow: 0 12px 32px rgba(11, 35, 69, 0.12);">

          <!-- Top Header Banner -->
          <tr>
            <td style="background: linear-gradient(135deg, #071a35 0%, #0B2345 60%, #15386b 100%); background-color: #0B2345; padding: 28px 32px; text-align: left;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="vertical-align: middle;">
                    <div style="font-size: 26px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.1;">
                      <span style="color: #ffffff;">Mat</span><span style="color: #F47712;">Shakti</span><sup style="color: #94a3b8; font-size: 11px; font-weight: 600;">™</sup>
                    </div>
                    <div style="margin-top: 5px; font-size: 11px; font-weight: 600; color: #cbd5e1; letter-spacing: 0.12em; text-transform: uppercase;">
                      ${subname}
                    </div>
                  </td>
                  <td align="right" style="vertical-align: middle;">
                    <span style="display: inline-block; padding: 6px 12px; border-radius: 999px; background-color: rgba(244, 119, 18, 0.18); border: 1px solid rgba(244, 119, 18, 0.45); color: #F47712; font-size: 10px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;">
                      ${safeBadge}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Tricolor / Brand Accent Strip -->
          <tr>
            <td style="height: 4px; background: linear-gradient(90deg, #F47712 0%, #fb923c 50%, #16a34a 100%); background-color: #F47712; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding: 32px 32px 24px;">
              <h1 style="margin: 0 0 14px; font-size: 22px; font-weight: 800; color: #0B2345; line-height: 1.3;">
                ${safeTitle}
              </h1>

              ${safeRecipient ? `<p style="margin: 0 0 12px; font-size: 15px; font-weight: 600; color: #0f172a;">Hello ${safeRecipient},</p>` : ''}

              ${safeIntro ? `<p style="margin: 0 0 16px; font-size: 14.5px; line-height: 1.65; color: #334155;">${safeIntro}</p>` : ''}

              ${formattedMessage ? `
                <div style="margin: 14px 0; padding: 16px 18px; background-color: #f8fafc; border-left: 4px solid #F47712; border-radius: 0 10px 10px 0; font-size: 14px; line-height: 1.7; color: #1e293b;">
                  ${formattedMessage}
                </div>
              ` : ''}

              ${detailsRowsHtml}

              ${ctaHtml}

              <!-- NDA Assurance Strip -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top: 26px; background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px;">
                <tr>
                  <td style="padding: 12px 16px; font-size: 12px; line-height: 1.5; color: #065f46;">
                    <strong>100% Strict Confidentiality:</strong> All campaign data, constituency briefings, and communications with <strong>${brandName}</strong> are protected under strict NDA &amp; ECI compliance standards.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Branded Footer -->
          <tr>
            <td style="background-color: #071a35; padding: 24px 32px; color: #cbd5e1;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <div style="font-size: 14px; font-weight: 700; color: #ffffff;">${brandName} Election War Room</div>
                    <div style="margin-top: 4px; font-size: 12px; color: #F47712; font-weight: 600;">${tagline}</div>
                    <div style="margin-top: 10px; font-size: 12px; line-height: 1.7; color: #94a3b8;">
                      Phone: <a href="tel:${phone}" style="color: #e2e8f0; text-decoration: none;">${phone}</a> &nbsp;|&nbsp;
                      Email: <a href="mailto:${email}" style="color: #e2e8f0; text-decoration: none;">${email}</a><br />
                      Location: ${address}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 11px; color: #64748b;">
                    &copy; ${new Date().getFullYear()} ${brandName}. All rights reserved. &bull;
                    <a href="${escapeHtml(baseUrl)}" target="_blank" style="color: #F47712; text-decoration: none;">Visit Portal</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function createSmtpTransporter(cfg) {
  return nodemailer.createTransport({
    host: cfg.smtpHost,
    port: cfg.smtpPort,
    secure: cfg.smtpPort === 465,
    auth: cfg.smtpUser ? { user: cfg.smtpUser, pass: cfg.smtpPass } : undefined,
    connectionTimeout: 9000,
    greetingTimeout: 9000,
    socketTimeout: 12000,
  });
}

function formatMailerError(err) {
  const msg = String(err?.message || err || 'Email failed');
  if (msg.toLowerCase().includes('timeout') || msg.includes('ETIMEDOUT') || msg.includes('ECONNREFUSED')) {
    return 'SMTP connection timed out. Note: Render Free plan blocks outbound SMTP ports (465/587). Use Brevo / Resend / Google Apps Script HTTPS mode below for instant live delivery on Render.';
  }
  if (msg.includes('535') || msg.toLowerCase().includes('username and password')) {
    return 'Gmail/SMTP rejected login (535). Make sure 2-Step Verification is ON and use a 16-character Google App Password.';
  }
  return msg;
}

export async function verifyEmailConnection() {
  const cfg = await getEmailConfig();
  if (!cfg.configured) {
    return { ok: false, reason: 'Email credentials are not configured yet. Fill and Save Email Settings first.' };
  }
  if (cfg.provider === 'smtp') {
    try {
      const t = createSmtpTransporter(cfg);
      await t.verify();
      return { ok: true, message: `SMTP connection verified (${cfg.smtpHost}:${cfg.smtpPort}) as ${cfg.from}` };
    } catch (e) {
      return { ok: false, reason: formatMailerError(e) };
    }
  }
  return { ok: true, message: `${cfg.provider.toUpperCase()} HTTPS delivery ready (${cfg.from})` };
}

export async function sendRichMail({
  to,
  subject,
  text,
  badge,
  title,
  recipientName,
  intro,
  details,
  ctaLabel,
  ctaUrl,
}) {
  if (!to) return { ok: false, reason: 'Recipient email is missing' };
  const cfg = await getEmailConfig();
  const { site } = cfg;
  const html = buildEmailHtml({
    badge: badge || 'MATSHAKTI OFFICIAL',
    title: title || subject,
    recipientName,
    intro,
    messageText: text,
    details,
    ctaLabel: ctaLabel || 'Visit MatShakti Website',
    ctaUrl: ctaUrl || site.siteUrl,
    site,
  });

  if (!cfg.configured) {
    return {
      ok: false,
      reason: 'Email delivery is not configured yet. Configure SMTP, Brevo/Resend API Key, or Gmail Webhook in Email Settings.',
      html,
    };
  }

  try {
    if (cfg.provider === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: cfg.from,
          to: [to],
          subject,
          html,
          text: text || intro || subject,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return { ok: false, reason: data.message || `Resend error (${res.status})`, html };
      }
      return { ok: true, html };
    }

    if (cfg.provider === 'brevo') {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': cfg.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: cfg.senderName, email: cfg.senderEmail },
          to: [{ email: to, name: recipientName || to }],
          subject,
          htmlContent: html,
          textContent: text || intro || subject,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return { ok: false, reason: data.message || `Brevo error (${res.status})`, html };
      }
      return { ok: true, html };
    }

    if (cfg.provider === 'webhook') {
      const res = await fetch(cfg.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to,
          subject,
          html,
          text: text || intro || subject,
          senderName: cfg.senderName,
        }),
      });
      if (!res.ok) {
        return { ok: false, reason: `Gmail Webhook returned HTTP ${res.status}`, html };
      }
      return { ok: true, html };
    }

    const t = createSmtpTransporter(cfg);
    await t.sendMail({
      from: cfg.from,
      replyTo: cfg.senderEmail,
      to,
      subject,
      text: text || intro || subject,
      html,
    });
    return { ok: true, html };
  } catch (e) {
    const cleanErr = formatMailerError(e);
    console.error('Email failed:', cleanErr);
    return { ok: false, reason: cleanErr, html };
  }
}

export async function sendMail(to, subject, text, templateOpts = {}) {
  const result = await sendRichMail({ to, subject, text, ...templateOpts });
  return result.ok;
}

export const notifyAdmin = async (subject, text, templateOpts = {}) => {
  const cfg = await getEmailConfig();
  return sendMail(cfg.notifyEmail, subject, text, {
    badge: 'ADMIN ALERT',
    ctaLabel: 'Open Admin Console',
    ...templateOpts,
  });
};
