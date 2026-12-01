import { Router } from 'express';
import {
  getStatus,
  saveConfig,
  verifyStatus,
  previewEmail,
  sendEmail,
} from '../controllers/emailController.js';
import { protect } from '../middleware/authMiddleware.js';

const r = Router();
r.get('/status', protect, getStatus);
r.put('/config', protect, saveConfig);
r.post('/verify', protect, verifyStatus);
r.post('/preview', protect, previewEmail);
r.post('/send', protect, sendEmail);

export default r;
