import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { crud, ah, pick } from './crud.js';
import { saveFile, removeFile, sendPrivate } from '../middleware/uploadMiddleware.js';
import { notifyAdmin, sendMail } from '../utils/emailService.js';

export const jobs = crud(Job, { search: ['title', 'location'], publicFilter: { published: true } });
export const applications = crud(Application, { search: ['name', 'email'], populate: 'job' });

applications.create = ah(async (req, res) => {
  if (req.body.website) return res.status(201).json({ message: 'Received' });
  if (!req.file) return res.status(400).json({ message: 'Please attach your resume (PDF or Word, max 5 MB)' });
  const job = await Job.findOne({ _id: req.body.job, published: true });
  if (!job) return res.status(400).json({ message: 'This job opening is no longer available' });
  const { url, publicId } = await saveFile(req.file, 'matshakti/resumes', { private: true });
  const doc = await Application.create({ ...pick(req.body, ['name', 'email', 'phone', 'coverNote']), job: job._id, resume: url, resumeId: publicId });
  const details = [
    { label: 'Position', value: job.title },
    { label: 'Applicant', value: doc.name },
    { label: 'Email', value: doc.email },
    { label: 'Phone', value: doc.phone },
    ...(doc.coverNote ? [{ label: 'Cover Note', value: doc.coverNote }] : []),
  ];
  notifyAdmin(`New job application: ${job.title}`, `${doc.name}\n${doc.email}\n${doc.phone}`, {
    badge: 'NEW APPLICATION',
    title: `New Application: ${job.title}`,
    intro: 'A candidate has applied for an open position on the MatShakti Careers portal.',
    details,
  });
  sendMail(
    doc.email,
    'Application received - MatShakti',
    `We have received your application for ${job.title}. Our recruitment team will review your resume and contact you if your profile matches.`,
    {
      badge: 'CAREERS DESK',
      title: 'Job Application Received',
      recipientName: doc.name,
      intro: `Thank you for applying to join MatShakti for the position of ${job.title}.`,
      details,
    }
  );
  res.status(201).json({ message: 'Received' });
});

// Admin only: resumes are stored privately and downloaded through this protected route
applications.resume = ah(async (req, res) => {
  const a = await Application.findById(req.params.id);
  if (!a?.resumeId) return res.status(404).json({ message: 'Resume not found' });
  sendPrivate(res, a.resumeId);
});
applications.remove = ah(async (req, res) => {
  const a = await Application.findByIdAndDelete(req.params.id);
  if (!a) return res.status(404).json({ message: 'Not found' });
  await removeFile(a.resumeId, { private: true });
  res.json({ message: 'Deleted' });
});
