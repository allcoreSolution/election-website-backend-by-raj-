import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import Project from '../models/Project.js';
import { slugify } from '../models/slug.js';

const projects = [
  {
    title: 'Turnaround in 18 Battleground Assembly Seats',
    category: 'Vidhan Sabha',
    year: '2024',
    client: 'State Campaign Committee (Western India)',
    summary: 'Overcame a 9.2% initial deficit through micro-booth welfare messaging, youth mobilization, and booth defense, securing 15 wins out of 18 contested seats.',
    description: `### Challenge
In the 2024 Assembly elections, the client was trailing in 18 key rural-semi-urban constituencies with an average anti-incumbency deficit of 9.2%. Opposition forces had dominated the local narrative on farmer distress and youth employment.

### MatShakti Strategy
1. **Constituency Reconnaissance:** We conducted a 40-day baseline survey across 4,200 sample voters per seat, uncovering that local welfare scheme delivery bottlenecks was the core voter dissatisfaction rather than state leadership approval.
2. **Hyper-Local Message Realignment:** Shifted the campaign narrative from defensive party achievements to a concrete "Vikas Sankalp Guarantee" localized for each taluka.
3. **Panna Pramukh War Room:** Activated 5,400 booth-level workers equipped with geo-tagged verification apps, ensuring 3 complete cycles of door-to-door household reach.
4. **Digital Blitz:** Distributed 120 localized video reels in vernacular dialects countering false rumors and highlighting candidate accessibility.

### Outcome
- Won 15 out of 18 contested seats (83.3% strike rate).
- Net positive swing of +11.4% recorded in swing booths.
- Zero booth incidents or polling irregularities reported due to rigorous booth agent legal training.`,
    cover: 'https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80'
    ],
    published: true
  },
  {
    title: 'Micro-Targeted Digital Blitz for Parliamentary Seat',
    category: 'Lok Sabha',
    year: '2024',
    client: 'Parliamentary Candidate Office (North India)',
    summary: 'Reached 4.8 lakh first-time and women voters through hyper-localized regional video content, 1,800 active WhatsApp community nodes, and viral reels.',
    description: `### Challenge
A massive parliamentary seat spanning 6 assembly segments with over 18.5 lakh registered voters. The candidate needed to establish rapid recognition and mobilize first-time voters without massive overspending.

### MatShakti Strategy
1. **Voter Segmentation:** Segmented the voter base into 4 key demographics: First-time Gen Z voters, rural women self-help group members, small shopkeepers, and agrarian youth.
2. **WhatsApp Command Center:** Architected a network of 1,800 opt-in localized WhatsApp broadcasting groups categorized by ward and village cluster.
3. **Daily Content Factory:** Produced 3-5 high-impact short-form videos daily covering candidate townhalls, youth vision talks, and rapid rebuttals to opponent speeches within 45 minutes of broadcast.
4. **Interactive Voter Bot:** Deployed an automated WhatsApp bot allowing voters to check their polling booth number and submit constituency issues directly to the candidate desk.

### Outcome
- 4.8 Lakh direct verified voter touchpoints achieved.
- Candidate favorability rating increased by 26% among women and youth cohorts.
- Record 72.4% voter turnout in targeted youth booths, yielding an outright victory by 41,200 votes.`,
    cover: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80'
    ],
    published: true
  },
  {
    title: 'Ward-by-Ward Civic Issue Resolution Campaign',
    category: 'Municipal Corporation',
    year: '2023',
    client: 'Urban Civic Alliance (Metropolitan Region)',
    summary: 'Mapped neighborhood-specific infrastructure grievances into a candidate action pledge, capturing 28 of 34 contested urban wards.',
    description: `### Challenge
In an urban civic election characterized by low voter turnout and cynicism toward municipal politicians, candidates needed a credible, issue-based appeal to mobilize middle-class and residential societies.

### MatShakti Strategy
1. **GIS Grievance Mapping:** Mapped every street-level issue—potable water pressure, stormwater drainage, garbage collection hotspots, and streetlighting—into a geospatial ward atlas.
2. **Ward-Specific Manifestos:** Released 34 customized single-page neighborhood action manifestos instead of a generic city-wide booklet.
3. **Resident Welfare Association (RWA) Townhalls:** Facilitated 84 structured, live-streamed townhalls with resident associations.
4. **Voter Slip Delivery Drive:** Ensured 96% door-to-door delivery of voter information cards with maps to the polling station.

### Outcome
- Captured 28 out of 34 contested municipal wards (82.3% strike rate).
- Highest middle-class voter turnout recorded in the civic body's 20-year history.`,
    cover: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80'
    ],
    published: true
  },
  {
    title: 'Grassroots Cadre Restructuring in Rural Assembly',
    category: 'Vidhan Sabha',
    year: '2023',
    client: 'Regional Coalition Leadership (Central India)',
    summary: 'Rebuilt 284 booth committees with GPS-verified Panna Pramukhs, boosting voter turnout by 7.8% on election day.',
    description: `### Challenge
A traditionally difficult rural constituency with scattered hamlets and demoralized local cadre. Previous elections suffered from ghost booth committees where listed volunteers never turned up on voting day.

### MatShakti Strategy
1. **Cadre Audit & Re-Recruitment:** Conducted physical verification of all 284 booth committees, replacing inactive agents with energetic youth and respected village elders.
2. **Panna Pramukh GPS App:** Provided an offline-first mobile app where each booth worker checked in at least 50 designated voter households.
3. **Turnout Simulation Drills:** Conducted dry-run polling day drills 10 days before actual voting to test communication lines.
4. **GOTV Emergency Squad:** Stationed rapid-transit volunteer squads with replacement EVM engineers and voter slips on voting day.

### Outcome
- 100% booth coverage verified with live GPS check-ins.
- Overall voter turnout surged by +7.8% in target villages.
- Secured victory by a margin of 14,800 votes in a seat previously lost by 8,000.`,
    cover: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=800&q=80'
    ],
    published: true
  },
  {
    title: 'First-Time Candidate Brand Transformation',
    category: 'Candidate Branding',
    year: '2024',
    client: 'Independent Leadership Campaign',
    summary: 'Transformed a clean-image social entrepreneur into a formidable constituency leader within 5 months, winning with a 22,000-vote margin.',
    description: `### Challenge
A well-educated first-time candidate entered a tough assembly contest dominated by entrenched family dynasties. Despite deep local philanthropic work, public perception saw the candidate as an outsider unprepared for electoral politics.

### MatShakti Strategy
1. **Persona Architecture:** Crafted a powerful candidate narrative around "Integrity, Competence, and Direct Service", highlighting zero criminal background and accessible leadership.
2. **Constituency Padyatra:** Designed a 38-day walking tour covering 140 villages, orchestrating daily evening chaupals where the candidate listened to villagers rather than lecturing.
3. **Oratory Coaching & Speechwriting:** Refined speech delivery, television debate performance, and localized dialect idioms.
4. **Anti-Smear Rapid Response:** Set up a 24/7 digital defense room to instantly refute opposition smear campaigns with verified legal affidavits.

### Outcome
- Decisive win with a 22,400+ vote margin over a 3-term incumbent.
- Highest voter favorability score (84%) among all candidates in the district.`,
    cover: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=800&q=80'
    ],
    published: true
  },
  {
    title: 'Zilla Parishad & Rural Local Body Sweep',
    category: 'Zilla Parishad',
    year: '2023',
    client: 'District Farmers Alliance',
    summary: 'Engineered a coordinated 54-seat district council victory by focusing exclusively on irrigation subsidies and crop insurance grievances.',
    description: `### Challenge
Elections across 54 Zilla Parishad seats were fragmented across multi-cornered contests. Farmers had deep frustration over delayed crop insurance payouts and electricity supply for tubewells.

### MatShakti Strategy
1. **Agri-Grievance Survey:** Collected village-by-village data on unpaid insurance claims, creating a hard-hitting "White Paper on Farmer Rights".
2. **Kisan Chaupal Network:** Conducted 220 village meetings led by local farming influencers equipped with MatShakti issue cards.
3. **Sound-Van Audio Jingles:** Deployed 15 mobile sound-vans playing catchy local folk songs explaining the election symbol and key pledges.
4. **Polling Day Logistics:** Stationed volunteer kiosks 200 meters outside every polling station to help elderly farmers check their voter roll slips.

### Outcome
- Swept 46 out of 54 contested Zilla Parishad seats.
- Formed the district governing council with a comfortable absolute majority.`,
    cover: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80'
    ],
    published: true
  }
];

const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/matshakti';
await mongoose.connect(uri);

let added = 0;
for (const p of projects) {
  const slug = slugify(p.title);
  const exists = await Project.findOne({ slug });
  if (exists) {
    exists.set(p);
    await exists.save();
    console.log(`Updated existing project: ${p.title}`);
  } else {
    await Project.create({ ...p, slug });
    added++;
    console.log(`Created project: ${p.title}`);
  }
}

console.log(`Finished. Total projects processed: ${projects.length}`);
await mongoose.disconnect();
