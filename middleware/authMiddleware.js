import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';

const readToken = (req) =>
  req.cookies?.token || (req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : null);

export async function optionalAuth(req, _res, next) {
  try {
    const t = readToken(req);
    if (t) {
      const { id } = jwt.verify(t, process.env.JWT_SECRET);
      req.admin = await Admin.findById(id).select('-password');
    }
  } catch { /* invalid token = treated as public visitor */ }
  next();
}

export async function protect(req, res, next) {
  await optionalAuth(req, res, () => {});
  if (!req.admin) return res.status(401).json({ message: 'Not authorised' });
  next();
}
