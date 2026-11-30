import mongoose from 'mongoose';
import slugPlugin from './slug.js';
const schema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
  icon: { type: String, default: 'Target' },
  short: { type: String, maxlength: 400 },
  overview: { type: String, maxlength: 4000 },
  image: String, banner: String,
  whatWeDo: [String], deliverables: [String], benefits: [String], related: [String],
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}, { timestamps: true });
schema.plugin(slugPlugin);
export default mongoose.model('Service', schema);
