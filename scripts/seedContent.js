import 'dotenv/config';
import mongoose from 'mongoose';
import Service from '../models/Service.js';
import Setting from '../models/Setting.js';
import { slugify } from '../models/slug.js';
import data from '../seeds/servicesData.js';

const settings = {
  site: {
    phone: '+91 98765 43210', email: 'info@matshakti.in', address: 'New Delhi, India',
    tagline: 'End-to-end election campaign solutions: from research and strategy to on-ground execution and election-day management.',
    facebook: '', instagram: '', youtube: '', x: '', linkedin: '',
  },
  home: {
    heroTitle: 'Campaigns built on research, run on the ground.',
    heroText: 'MatShakti manages the complete election campaign: research, strategy, communication, field teams and election-day coordination.',
    heroImage: '', introTitle: 'A 360° partner for election campaigns',
    introText: 'MatShakti is an election campaign management company. We bring research, strategy, media, digital and field operations together under one accountable team.',
    introImage: '', stats: '', // "Label|Value" per line. Add only verified figures.
  },
  about: {
    intro: 'MatShakti supports candidates and parties with professional, data-backed and ethical campaign management.',
    vision: 'To be the most trusted partner for well-run, evidence-based election campaigns.',
    mission: 'To give every campaign access to professional research, strategy and execution.',
    values: 'Integrity|We work within the law and the Model Code of Conduct.\nEvidence|We decide with data, not guesswork.\nAccountability|One team answers for results.\nRespect|We treat voters, volunteers and clients with respect.',
    approach: 'We start with research, plan with the client, execute with integrated teams and report openly.',
  },
  seo: { defaultTitle: 'MatShakti | Election Campaign Management', defaultDescription: 'End-to-end election campaign management: research, strategy, communication, ground operations and election-day coordination.', ogImage: '' },
};

await mongoose.connect(process.env.MONGO_URI);
let added = 0;
for (const [i, d] of data.entries()) {
  const slug = slugify(d.title);
  if (await Service.exists({ slug })) continue;
  const related = [data[(i + 1) % data.length], data[(i + 2) % data.length]].map((x) => slugify(x.title));
  await Service.create({ ...d, slug, related, order: i + 1 });
  added++;
}
for (const [key, value] of Object.entries(settings)) await Setting.updateOne({ key }, { $setOnInsert: { value } }, { upsert: true });
console.log(`Services added: ${added}. Default settings ensured.`);
await mongoose.disconnect();
