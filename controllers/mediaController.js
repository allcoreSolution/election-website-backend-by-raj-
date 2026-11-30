import Media from '../models/Media.js';
import { crud, ah } from './crud.js';
import { saveFile, removeFile } from '../middleware/uploadMiddleware.js';

export const media = crud(Media, { search: ['name'] });
media.upload = ah(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file received' });
  const { url, publicId } = await saveFile(req.file);
  res.status(201).json(await Media.create({ url, publicId, name: req.file.originalname, size: req.file.size }));
});
media.remove = ah(async (req, res) => {
  const doc = await Media.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Not found' });
  await removeFile(doc.publicId);
  res.json({ message: 'Deleted' });
});
