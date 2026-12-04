import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import { jobRoutes, applicationRoutes } from './routes/careerRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import consultationRoutes from './routes/consultationRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import StoredFile from './models/StoredFile.js';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error('Set a JWT_SECRET of at least 16 characters in server/.env');
  process.exit(1);
}
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, contentSecurityPolicy: false }));
// CORS & CSRF origin handling (supports localhost, 127.0.0.1, and deployed frontend origins)
const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowed = Array.from(new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://election-website-frontend-by-raj-gqrj.onrender.com',
  ...envOrigins,
]));
app.use(cors({ origin: allowed, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (!origin || allowed.includes(origin) || origin === `${req.protocol}://${req.get('host')}`) return next();
  res.status(403).json({ message: 'Request blocked: unknown origin' });
});
app.use(cookieParser());
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: true, legacyHeaders: false }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.get('/uploads/:filename', async (req, res, next) => {
  try {
    const doc = await StoredFile.findOne({
      filename: path.basename(req.params.filename),
      isPrivate: { $ne: true },
    });
    if (!doc?.data) return next();
    res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(doc.data);
  } catch (e) {
    return next(e);
  }
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/team', teamRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/email', emailRoutes);
app.use('/api', notFound);

// Production: serve the built React app from the same server
const dist = path.join(__dirname, '..', 'client', 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}
app.use(errorHandler);

export { app };
export default app;

const port = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test') {
  connectDB()
    .then(() => app.listen(port, () => console.log(`MatShakti API on :${port}`)))
    .catch((e) => { console.error('Startup failed:', e.message); process.exit(1); });
}
