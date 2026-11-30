import mongoose from 'mongoose';
export default mongoose.model('Team', new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  role: { type: String, required: [true, 'Designation is required'], trim: true },
  bio: { type: String, maxlength: 2000 },
  photo: String,
  leadership: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}, { timestamps: true }));
