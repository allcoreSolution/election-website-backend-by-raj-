import mongoose from 'mongoose';
export default mongoose.model('Consultation', new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
  email: { type: String, required: [true, 'Email is required'], match: [/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'Enter a valid email address'], lowercase: true, trim: true },
  phone: { type: String, required: [true, 'Phone is required'], match: [/^[0-9+\-\s()]{7,18}$/, 'Enter a valid phone number'] },
  organization: { type: String, maxlength: 150 },
  service: { type: String, required: [true, 'Select a service'] },
  date: { type: String, required: [true, 'Preferred date is required'], match: [/^\d{4}-\d{2}-\d{2}$/, 'Invalid date'] },
  time: { type: String, required: [true, 'Preferred time is required'] },
  requirements: { type: String, maxlength: 3000 },
  status: { type: String, enum: ['New', 'Confirmed', 'Completed', 'Cancelled'], default: 'New' },
}, { timestamps: true }));
