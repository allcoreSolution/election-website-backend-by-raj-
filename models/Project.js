import mongoose from 'mongoose';
import slugPlugin from './slug.js';
const schema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 150 },
  category: { type: String, required: [true, 'Category is required'], trim: true },
  client: String, year: String,
  summary: { type: String, maxlength: 500 },
  description: { type: String, maxlength: 8000 },
  cover: String, images: [String],
  published: { type: Boolean, default: false }, // only authorised projects go public
}, { timestamps: true });
schema.plugin(slugPlugin);
export default mongoose.model('Project', schema);
