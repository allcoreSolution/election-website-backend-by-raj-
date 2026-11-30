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
    const summary = fields.map((f) => `${f}: ${doc[f] ?? ''}`).join('\n');
    notifyAdmin(`New ${label}`, summary);
    sendMail(doc.email, `We received your ${label.toLowerCase()} - Janmat360`,
      `Hello ${doc.name},\n\nThank you for contacting Janmat360. We have received your ${label.toLowerCase()} and will reply within one working day.\n\n${summary}\n\nJanmat360`);
    res.status(201).json({ message: 'Received', id: doc._id });
  });
