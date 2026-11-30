import mongoose from 'mongoose';
const EMAIL = [/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'Enter a valid email address'];
const PHONE = [/^[0-9+\-\s()]{7,18}$/, 'Enter a valid phone number'];
export default mongoose.model('Application', new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
  email: { type: String, required: [true, 'Email is required'], match: EMAIL, lowercase: true, trim: true },
  phone: { type: String, required: [true, 'Phone is required'], match: PHONE },
  coverNote: { type: String, maxlength: 3000 },
  resume: { type: String, required: true }, resumeId: String,
  status: { type: String, enum: ['New', 'Reviewing', 'Shortlisted', 'Rejected', 'Hired'], default: 'New' },
}, { timestamps: true }));
