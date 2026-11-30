import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 10 },
  phone: { type: String, default: '', trim: true },
  role: { type: String, default: 'Super Administrator', trim: true },
  designation: { type: String, default: 'Chief Campaign Director', trim: true },
  avatar: { type: String, default: '', trim: true },
  bio: { type: String, default: '', trim: true },
  lastLogin: { type: Date, default: Date.now },
}, { timestamps: true });

schema.methods.matches = function (pw) { return bcrypt.compare(pw, this.password); };
export const hashPassword = (pw) => bcrypt.hash(pw, 12);
export default mongoose.model('Admin', schema);
