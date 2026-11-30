import mongoose from 'mongoose';
export default mongoose.model('Media', new mongoose.Schema({
  url: { type: String, required: true }, publicId: String, name: String, size: Number,
}, { timestamps: true }));
