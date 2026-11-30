export const notFound = (_req, res) => res.status(404).json({ message: 'Not found' });

export const errorHandler = (err, _req, res, _next) => {
  if (err.name === 'ValidationError')
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(' ') });
  if (err.name === 'CastError') return res.status(400).json({ message: `Invalid value for ${err.path}` });
  if (err.code === 11000) return res.status(409).json({ message: 'A record with the same unique value already exists.' });
  if (err.name === 'MulterError' || err.status === 400) return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(err.status || 500).json({ message: process.env.NODE_ENV === 'production' ? 'Server error' : err.message });
};
