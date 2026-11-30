import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import Job from '../models/Job.js';

const jobs = [
  {
    title: 'Campaign Manager / War Room Lead',
    type: 'Full time',
    location: 'State Battleground War Rooms / Regional',
    description: `We are looking for seasoned Campaign Managers to take direct operational ownership of assembly and parliamentary constituency war rooms. You will be the candidate's primary strategic liaison, managing day-to-day coordination between survey intelligence, field cadre, and digital perception units.`,
    requirements: [
      '3+ years of experience leading field political campaigns, consultancy engagements, or large-scale grassroots operations',
      'Proven ability to manage cross-functional teams of 20+ field managers and 500+ booth volunteers',
      'Fluency in Hindi and at least one regional language; high emotional intelligence and crisis composure',
      'Willingness to relocate to constituency war rooms for 60-90 day active campaign cycles'
    ],
    published: true
  },
  {
    title: 'Political Data Analyst & Psephologist',
    type: 'Full time',
    location: 'New Delhi (Central Strategy Desk)',
    description: `Join our quantitative intelligence unit to analyze raw voter rolls, demographic census cross-tabs, historical booth swing margins, and daily field tracking surveys. You will build regression models and generate daily strategic telemetry briefs for party leadership.`,
    requirements: [
      'Degree in Statistics, Economics, Data Science, Political Science, or related quantitative field',
      'Proficiency in Python/R, SQL, and data visualization tools (Tableau, PowerBI, or GIS software)',
      'Deep understanding of Indian electoral geography, caste matrix dynamics, and past election data',
      'Strong ability to translate complex numerical patterns into 1-page executive action points'
    ],
    published: true
  },
  {
    title: 'Ground Research & Survey Associate',
    type: 'Contract',
    location: 'Multiple States (Field Deployment)',
    description: `Drive quantitative and qualitative voter surveys across designated assembly seats. You will conduct in-person voter interviews, identify emerging community grievances, and monitor opposition ground movements using our GPS-verified audit app.`,
    requirements: [
      'Graduates in any discipline with strong interpersonal communication and local dialect fluency',
      'High stamina for intensive village-to-village and ward-to-ward fieldwork',
      'Uncompromising integrity: 100% commitment to recording true voter responses without bias',
      'Prior experience with market research, political surveys, or census enumeration is a plus'
    ],
    published: true
  },
  {
    title: 'Digital Narrative & Viral Video Producer',
    type: 'Full time',
    location: 'New Delhi / Hybrid',
    description: `Create high-impact political video content that drives regional discourse. You will lead our rapid-response creative desk, turning campaign rally moments, candidate soundbites, and voter grievance stories into viral reels and WhatsApp broadcast assets within 60 minutes.`,
    requirements: [
      'Expertise in Adobe Premiere Pro, After Effects, and mobile short-form video creation',
      'Sharp political sense of humor, meme literacy, and understanding of regional sentiment',
      'Experience running political, news, or high-engagement social media channels',
      'Ability to thrive under tight deadlines during fast-moving election news cycles'
    ],
    published: true
  },
  {
    title: 'Panna Pramukh Zonal Coordinator',
    type: 'Contract',
    location: 'Western / Northern India Battlegrounds',
    description: `Oversee the recruitment, training, and verification of booth captains and Panna Pramukhs across 250+ polling stations. You will conduct booth-readiness mock drills and oversee last-mile voter slip distribution.`,
    requirements: [
      'Strong background in youth mobilization, student politics, or grassroots NGO work',
      'Command over local rural dialects and ability to build trust with village elders',
      'Disciplined tracking using mobile apps and daily reporting to central war room',
      'Availability for full-time on-ground stay during the final 45 days before polling'
    ],
    published: true
  },
  {
    title: 'Political Communications & Speechwriter Intern',
    type: 'Internship',
    location: 'New Delhi (Central Strategy Desk)',
    description: `Work directly with our senior speechwriters and media consultants. You will assist in drafting rally talking points, press releases, local manifesto pledges, and television debate preparation binders for candidate teams.`,
    requirements: [
      'Exceptional writing skills in Hindi, English, or key regional languages',
      'Keen follower of daily Indian political news, debates, and policy manifestos',
      'Enthusiastic researcher with fast reading and synthesis capabilities',
      'Fresh graduates or final-year students in Journalism, Mass Comm, or Political Science'
    ],
    published: true
  }
];

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/janmat360';
await mongoose.connect(uri);

let count = 0;
for (const j of jobs) {
  const exists = await Job.findOne({ title: j.title });
  if (exists) {
    exists.set(j);
    await exists.save();
    console.log(`Updated job: ${j.title}`);
  } else {
    await Job.create(j);
    count++;
    console.log(`Created job: ${j.title}`);
  }
}

console.log(`Finished. Total jobs processed: ${jobs.length}`);
await mongoose.disconnect();
