import Setting from '../models/Setting.js';
import { ah } from './crud.js';

const KEYS = ['site', 'home', 'about', 'seo'];
export const getAll = ah(async (_req, res) => {
  const docs = await Setting.find({ key: { $in: KEYS } });
  res.json(Object.fromEntries(docs.map((d) => [d.key, d.value])));
});
export const getOne = ah(async (req, res) => {
  if (!KEYS.includes(req.params.key)) return res.status(400).json({ message: 'Unknown settings group' });
  const doc = await Setting.findOne({ key: req.params.key });
  res.json(doc?.value || {});
});
export const saveOne = ah(async (req, res) => {
  if (!KEYS.includes(req.params.key)) return res.status(400).json({ message: 'Unknown settings group' });
  const value = Object.fromEntries(Object.entries(req.body.value || {}).map(([k, v]) => [k, String(v ?? '')]));
  const doc = await Setting.findOneAndUpdate({ key: req.params.key }, { value }, { upsert: true, new: true });
  res.json(doc.value);
});
