import mongoose from 'mongoose';

export const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const pick = (o = {}, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const FILTERS = ['status', 'category', 'type', 'published', 'job'];

// Generic CRUD. publicFilter is applied to everyone who is not a logged-in admin.
export function crud(Model, { search = [], publicFilter = {}, sort = '-createdAt', populate = '' } = {}) {
  const scope = (req, f = {}) => (req.admin ? f : { ...f, ...publicFilter });
  const keyOf = (id) => (mongoose.isValidObjectId(id) ? { _id: id } : { slug: id });

  return {
    list: ah(async (req, res) => {
      const { page = 1, limit = 10, q } = req.query;
      const f = {};
      FILTERS.forEach((k) => {
        if (req.query[k] !== undefined && req.query[k] !== '') {
          if (k === 'published') {
            f[k] = req.query[k] === 'true' || req.query[k] === true;
          } else {
            f[k] = String(req.query[k]);
          }
        }
      });
      if (q && search.length) f.$or = search.map((k) => ({ [k]: new RegExp(esc(q), 'i') }));
      const filter = scope(req, f);
      const l = Math.min(Number(limit) || 10, 100);
      const p = Math.max(Number(page) || 1, 1);
      const [items, total] = await Promise.all([
        Model.find(filter).sort(sort).skip((p - 1) * l).limit(l).populate(populate),
        Model.countDocuments(filter),
      ]);
      res.json({ items, total, page: p, pages: Math.ceil(total / l) || 1 });
    }),
    get: ah(async (req, res) => {
      const doc = await Model.findOne(scope(req, keyOf(req.params.id))).populate(populate);
      if (!doc) return res.status(404).json({ message: 'Not found' });
      res.json(doc);
    }),
    create: ah(async (req, res) => res.status(201).json(await Model.create(req.body))),
    update: ah(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) return res.status(404).json({ message: 'Not found' });
      const { _id, createdAt, updatedAt, __v, ...data } = req.body;
      if (data.job && typeof data.job === 'object' && data.job._id) {
        data.job = data.job._id;
      }
      doc.set(data);
      await doc.save(); // runs validators and slug hook
      res.json(doc);
    }),
    remove: ah(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) return res.status(404).json({ message: 'Not found' });
      res.json({ message: 'Deleted' });
    }),
  };
}
