import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

export const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { message: 'Too many submissions. Please try again later.' },
});

export default function makeRoutes(c, { publicRead = false, publicCreate = false, createMiddleware = [] } = {}) {
  const r = Router();
  r.get('/', publicRead ? optionalAuth : protect, c.list);
  r.get('/:id', publicRead ? optionalAuth : protect, c.get);
  r.post('/', ...(publicCreate ? [formLimiter, ...createMiddleware] : [protect, ...createMiddleware]), c.create);
  r.put('/:id', protect, c.update);
  r.delete('/:id', protect, c.remove);
  return r;
}
