import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { cloudinaryEnabled, getCloudinary } from '../config/cloudinary.js';
import StoredFile from '../models/StoredFile.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'uploads');          // served at /uploads (images only)
export const privateDir = path.join(root, 'private-uploads'); // never served statically (resumes)

const EXT = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'application/pdf': '.pdf',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};
export const IMAGES = ['image/jpeg', 'image/png', 'image/webp'];
export const RESUMES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

// The browser-supplied mimetype can be faked, so also check the file's first bytes.
const starts = (b, sig, off = 0) => sig.every((v, i) => b[off + i] === v);
const SIGNATURES = {
  'image/jpeg': (b) => starts(b, [0xff, 0xd8, 0xff]),
  'image/png': (b) => starts(b, [0x89, 0x50, 0x4e, 0x47]),
  'image/webp': (b) => starts(b, [0x52, 0x49, 0x46, 0x46]) && starts(b, [0x57, 0x45, 0x42, 0x50], 8),
  'application/pdf': (b) => starts(b, [0x25, 0x50, 0x44, 0x46]),
  'application/msword': (b) => starts(b, [0xd0, 0xcf, 0x11, 0xe0]),
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': (b) => starts(b, [0x50, 0x4b, 0x03, 0x04]),
};
const bad = (msg) => Object.assign(new Error(msg), { status: 400 });

export const makeUpload = (allowed) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) => (allowed.includes(file.mimetype) ? cb(null, true) : cb(bad('File type not allowed'))),
  });

export async function saveFile(file, folder = 'matshakti', { private: isPrivate = false } = {}) {
  if (!SIGNATURES[file.mimetype]?.(file.buffer)) throw bad('File content does not match its type');
  const name = crypto.randomBytes(16).toString('hex') + EXT[file.mimetype];
  if (cloudinaryEnabled()) {
    const c = getCloudinary();
    const opts = isPrivate
      ? { folder, public_id: name, resource_type: 'raw', type: 'authenticated' } // not publicly reachable
      : { folder, resource_type: 'image' };
    return new Promise((resolve, reject) => {
      c.uploader.upload_stream(opts, (err, r) => (err ? reject(err) : resolve({ url: r.secure_url, publicId: r.public_id })))
        .end(file.buffer);
    });
  }

  // Persist file bytes in MongoDB so uploads survive Render ephemeral restarts/sleeps
  await StoredFile.findOneAndUpdate(
    { filename: name },
    { filename: name, mimeType: file.mimetype, size: file.size || file.buffer.length, isPrivate, data: file.buffer },
    { upsert: true, new: true }
  );

  // Also write to local disk cache when writable
  try {
    const dir = isPrivate ? privateDir : publicDir;
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), file.buffer);
  } catch { /* disk cache is optional when MongoDB persistence succeeds */ }

  return { url: isPrivate ? 'private' : `/uploads/${name}`, publicId: name };
}

export async function removeFile(publicId, { private: isPrivate = false } = {}) {
  if (!publicId) return;
  try {
    if (cloudinaryEnabled()) {
      await getCloudinary().uploader.destroy(publicId, isPrivate ? { resource_type: 'raw', type: 'authenticated' } : { resource_type: 'image' });
    } else {
      const safeName = path.basename(publicId);
      await StoredFile.deleteOne({ filename: safeName }).catch(() => {});
      await fs.unlink(path.join(isPrivate ? privateDir : publicDir, safeName)).catch(() => {});
    }
  } catch { /* already gone */ }
}

// Admin-only download of a private file
export async function sendPrivate(res, publicId) {
  if (cloudinaryEnabled()) {
    return res.redirect(getCloudinary().url(publicId, { resource_type: 'raw', type: 'authenticated', sign_url: true, secure: true }));
  }
  const safeName = path.basename(publicId);
  const diskPath = path.join(privateDir, safeName);
  try {
    await fs.access(diskPath);
    return res.download(diskPath);
  } catch {
    const doc = await StoredFile.findOne({ filename: safeName });
    if (!doc?.data) return res.status(404).json({ message: 'Resume file not found' });
    res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    return res.send(doc.data);
  }
}
