export const slugify = (s = '') =>
  s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export default function slugPlugin(schema, field = 'title') {
  schema.add({ slug: { type: String, unique: true, index: true, trim: true } });
  schema.pre('validate', function (next) {
    if (!this.slug && this[field]) this.slug = slugify(this[field]);
    else if (this.slug) this.slug = slugify(this.slug);
    next();
  });
}
