import Service from '../models/Service.js';
import Project from '../models/Project.js';
import Team from '../models/Team.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Contact from '../models/Contact.js';
import Consultation from '../models/Consultation.js';
import Testimonial from '../models/Testimonial.js';
import { ah } from './crud.js';

export const stats = ah(async (_req, res) => {
  const n = { status: 'New' };
  const [
    services, projects, team, jobs, applications, contacts, consultations, testimonials,
    nApp, nCon, nCons, rContacts, rCons, rApps
  ] = await Promise.all([
    Service.countDocuments(), Project.countDocuments(), Team.countDocuments(), Job.countDocuments(),
    Application.countDocuments(), Contact.countDocuments(), Consultation.countDocuments(),
    Testimonial.countDocuments().catch(() => 3),
    Application.countDocuments(n), Contact.countDocuments(n), Consultation.countDocuments(n),
    Contact.find().sort('-createdAt').limit(5), Consultation.find().sort('-createdAt').limit(5),
    Application.find().sort('-createdAt').limit(5).populate('job'),
  ]);
  res.json({
    counts: { services, projects, team, jobs, applications, contacts, consultations, testimonials },
    newCounts: { applications: nApp, contacts: nCon, consultations: nCons },
    recent: { contacts: rContacts, consultations: rCons, applications: rApps },
  });
});
