import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  filename: { type: String, required: true, unique: true, index: true },
  mimeType: { type: String, required: true },
  size: { type: Number, default: 0 },
  isPrivate: { type: Boolean, default: false },
  data: { type: Buffer, required: true },
}, { timestamps: true });

export default mongoose.model('StoredFile', schema);
