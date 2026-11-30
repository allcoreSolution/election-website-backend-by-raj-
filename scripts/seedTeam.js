import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import Team from '../models/Team.js';

const members = [
  {
    name: 'Rajeshwar Pratap Singh',
    role: 'Founder & Chief Campaign Strategist',
    bio: '22+ years in Indian electoral strategy. Led winning campaigns across 14 states, directing booth operations and coalition negotiations for over 90 parliamentary and assembly contests.',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    leadership: true,
    order: 1,
    published: true
  },
  {
    name: 'Dr. Ananya Mukherjee',
    role: 'Head of Psephology & Data Science',
    bio: 'Ph.D. in Applied Statistics from ISI Kolkata. Pioneer in micro-caste matrix regression, GIS-based booth telemetry, and voter sentiment swing algorithms.',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
    leadership: true,
    order: 2,
    published: true
  },
  {
    name: 'Vikramjit Sen',
    role: 'Director of Field Mobilization & Cadre War Room',
    bio: 'Former state youth organizer with unparalleled grassroots network. Has recruited and trained over 65,000 Panna Pramukhs across semi-urban and rural battlegrounds.',
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
    leadership: true,
    order: 3,
    published: true
  },
  {
    name: 'Rohit Verma',
    role: 'Chief Digital Officer & Creative Director',
    bio: 'Specialist in rapid-response social media perception, hyper-localized vernacular video factories, and WhatsApp community broadcasting networks.',
    photo: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80',
    leadership: true,
    order: 4,
    published: true
  },
  {
    name: 'Meenakshi Iyer',
    role: 'Lead Speechwriter & Public Persona Coach',
    bio: 'Senior journalist and oratory consultant who has scripted over 450 major political rally addresses, manifestos, and television debate strategies.',
    photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80',
    leadership: false,
    order: 5,
    published: true
  },
  {
    name: 'Amitabh Choudhary',
    role: 'Zonal Ground Operations Lead',
    bio: 'Oversees assembly-level war rooms, door-to-door padyatra deployment, and local influencer liaison in Hindi heartland constituencies.',
    photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80',
    leadership: false,
    order: 6,
    published: true
  },
  {
    name: 'Adv. Siddharth Kulkarni',
    role: 'Chief Legal Counsel & ECI Liaison',
    bio: 'Advocate specializing in election law, nomination filing vetting, Model Code of Conduct defence, and statutory campaign expenditure audits.',
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80',
    leadership: false,
    order: 7,
    published: true
  },
  {
    name: 'Pooja Deshmukh',
    role: 'Lead Geospatial & Demographic Cartographer',
    bio: 'Transforms voter rolls into 3D heatmaps of constituency infrastructure, village-level water access, and booth-level swing probabilities.',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    leadership: false,
    order: 8,
    published: true
  }
];

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/janmat360';
await mongoose.connect(uri);

let added = 0;
for (const m of members) {
  const exists = await Team.findOne({ name: m.name });
  if (exists) {
    exists.set(m);
    await exists.save();
    console.log(`Updated team member: ${m.name}`);
  } else {
    await Team.create(m);
    added++;
    console.log(`Created team member: ${m.name}`);
  }
}

console.log(`Finished. Total team members processed: ${members.length}`);
await mongoose.disconnect();
