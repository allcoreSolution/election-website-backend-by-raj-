import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import Service from '../models/Service.js';

const images = {
  'election-research-and-analysis': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
  'campaign-strategy-and-planning': 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
  'survey-and-voter-insights': 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80',
  'political-communication': 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80',
  'media-production': 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
  'digital-campaign-and-social-media': 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80',
  'ground-operations': 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
  'event-and-rally-management': 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
  'volunteer-and-booth-management': 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=1200&q=80',
  'creative-and-design-services': 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
  'compliance-and-documentation': 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1200&q=80',
  'election-day-coordination': 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
  'village-and-gram-panchayat-elections': 'https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=1200&q=80'
};

const defaultImg = 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80';

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/matshakti';
await mongoose.connect(uri);

const all = await Service.find({});
for (const s of all) {
  const img = images[s.slug] || defaultImg;
  s.image = img;
  s.banner = img;
  await s.save();
}

console.log('All services updated. Total in DB:', all.length);
await mongoose.disconnect();
