import jwt from 'jsonwebtoken';
import Admin, { hashPassword } from '../models/Admin.js';
import { ah } from './crud.js';

const cookieOpts = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: process.env.COOKIE_SAMESITE || (isProd ? 'none' : 'lax'),
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};
const safe = (a) => ({
  id: a._id,
  name: a.name,
  email: a.email,
  phone: a.phone || '',
  role: a.role || 'Super Administrator',
  designation: a.designation || 'Chief Campaign Director',
  avatar: a.avatar || '',
  bio: a.bio || '',
  lastLogin: a.lastLogin || a.updatedAt,
  createdAt: a.createdAt,
});

export const login = ah(async (req, res) => {
  const admin = await Admin.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (!admin || !(await admin.matches(String(req.body.password || ''))))
    return res.status(401).json({ message: 'Invalid email or password' });
  const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES || '7d' });
  res.cookie('token', token, cookieOpts()).json({ admin: safe(admin), token });
});
export const me = (req, res) => res.json({ admin: safe(req.admin) });
export const logout = (_req, res) => res.clearCookie('token', cookieOpts()).json({ message: 'Logged out' });
export const changePassword = ah(async (req, res) => {
  const admin = await Admin.findById(req.admin._id);
  const { current = '', next = '' } = req.body;
  if (!(await admin.matches(String(current)))) return res.status(400).json({ message: 'Current password is incorrect' });
  if (String(next).length < 10) return res.status(400).json({ message: 'New password must be at least 10 characters' });
  admin.password = await hashPassword(String(next));
  await admin.save();
  res.json({ message: 'Password updated' });
});

export const updateProfile = ah(async (req, res) => {
  const admin = await Admin.findById(req.admin._id);
  if (!admin) return res.status(404).json({ message: 'Admin account not found' });

  const { name, email, phone, designation, bio, avatar } = req.body;
  if (name && String(name).trim()) admin.name = String(name).trim();
  if (email && String(email).trim()) {
    const cleanEmail = String(email).toLowerCase().trim();
    const exists = await Admin.findOne({ email: cleanEmail, _id: { $ne: admin._id } });
    if (exists) return res.status(400).json({ message: 'Email address is already in use by another account' });
    admin.email = cleanEmail;
  }
  if (phone !== undefined) admin.phone = String(phone).trim();
  if (designation !== undefined) admin.designation = String(designation).trim();
  if (bio !== undefined) admin.bio = String(bio).trim();
  if (avatar !== undefined) admin.avatar = String(avatar).trim();

  await admin.save();
  res.json({ message: 'Profile updated successfully', admin: safe(admin) });
});
