import { ah, pick } from './crud.js';
import { notifyAdmin, sendMail } from '../utils/emailService.js';

// Public form handler: whitelist fields, drop bots (honeypot), sanitize data, save, send emails.
export const submission = (Model, fields, label) =>
  ah(async (req, res) => {
    if (req.body._gotcha_hp) return res.status(201).json({ message: 'Received' }); // honeypot filled = bot
    const rawData = pick(req.body, fields);
    const data = {};
    for (const [k, v] of Object.entries(rawData)) {
      if (typeof v === 'string') {
        const trimmed = v.trim();
        if (trimmed.length > 0) data[k] = trimmed;
      } else if (v !== undefined && v !== null) {
        data[k] = v;
      }
    }
    const doc = await Model.create(data);
    const details = fields
      .filter((f) => doc[f] !== undefined && doc[f] !== null && String(doc[f]).trim() !== '')
      .map((f) => ({ label: f.charAt(0).toUpperCase() + f.slice(1), value: doc[f] }));
    const summary = fields.map((f) => `${f}: ${doc[f] ?? ''}`).join('\n');

    notifyAdmin(`New ${label} - MatShakti`, summary, {
      badge: `NEW ${label.toUpperCase()}`,
      title: `New ${label} Received`,
      intro: `A new ${label.toLowerCase()} has been submitted via the MatShakti portal.`,
      details,
    });
    sendMail(
      doc.email,
      `We received your ${label.toLowerCase()} - MatShakti`,
      `Thank you for reaching out to MatShakti. Our senior political strategy desk has logged your ${label.toLowerCase()} and will connect with you shortly.`,
      {
        badge: `${label.toUpperCase()} RECEIVED`,
        title: `Your ${label} Has Been Received`,
        recipientName: doc.name,
        intro: `Thank you for contacting MatShakti. We have securely recorded your ${label.toLowerCase()} details below:`,
        details,
      }
    );
    res.status(201).json({ message: 'Received', id: doc._id });
  });
