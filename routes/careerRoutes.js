import { Router } from 'express';
import { jobs, applications } from '../controllers/careerController.js';
import makeRoutes, { formLimiter } from './makeRoutes.js';
import { protect } from '../middleware/authMiddleware.js';
import { makeUpload, RESUMES } from '../middleware/uploadMiddleware.js';

export const jobRoutes = makeRoutes(jobs, { publicRead: true });

// Applications: public may only POST (with a resume); everything else is admin-only.
const resume = makeUpload(RESUMES).single('resume');
export const applicationRoutes = Router();
applicationRoutes.post('/', formLimiter, resume, applications.create);
applicationRoutes.get('/', protect, applications.list);
applicationRoutes.get('/:id/resume', protect, applications.resume);
applicationRoutes.get('/:id', protect, applications.get);
applicationRoutes.put('/:id', protect, applications.update);
applicationRoutes.delete('/:id', protect, applications.remove);
