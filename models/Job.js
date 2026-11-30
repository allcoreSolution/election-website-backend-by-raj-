import mongoose from 'mongoose';
export default mongoose.model('Job', new mongoose.Schema({
  title: { type: String, required: [true, 'Job title is required'], trim: true },
  type: { type: String, enum: ['Full time', 'Part time', 'Contract', 'Internship'], default: 'Full time' },
  location: { type: String, trim: true },
  description: { type: String, maxlength: 6000 },
  requirements: [String],
  published: { type: Boolean, default: true },
}, { timestamps: true }));
