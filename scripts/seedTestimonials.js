import 'dotenv/config';
import mongoose from 'mongoose';
import Testimonial from '../models/Testimonial.js';

await mongoose.connect(process.env.MONGO_URI);

const sampleTestimonials = [
  {
    name: 'State Election Campaign Directorate',
    designation: 'Assembly Election War Room Chief',
    quote: 'The granular booth-level telemetry and volunteer synchronization provided our campaign with unprecedented operational clarity throughout the final 45 days.',
    sample: true,
    published: true,
  },
  {
    name: 'Parliamentary Constituency Office',
    designation: 'Chief Campaign Strategist',
    quote: 'JANMAT360’s data-backed perception audits and real-time voter pulse helped our war room make rapid, evidence-based tactical decisions right up to polling day.',
    sample: true,
    published: true,
  },
  {
    name: 'Regional Campaign Committee',
    designation: 'Senior Political Advisor & Field In-charge',
    quote: 'Their voter mobilization framework and door-to-door cadre tracking ensured high voter turnout across critical swing booths on voting day.',
    sample: true,
    published: true,
  },
];

for (const t of sampleTestimonials) {
  const exists = await Testimonial.findOne({ name: t.name });
  if (!exists) {
    await Testimonial.create(t);
  }
}

console.log('Sample testimonials seeded successfully.');
await mongoose.disconnect();
