import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, me, logout, changePassword, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 25, message: { message: 'Too many login attempts. Try again later.' } });
const r = Router();
r.post('/login', loginLimiter, login); // no public registration route exists
r.get('/me', protect, me);
r.post('/logout', logout);
r.put('/password', protect, changePassword);
r.put('/profile', protect, updateProfile);
export default r;
