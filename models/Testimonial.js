import mongoose from 'mongoose';
export default mongoose.model('Testimonial', new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  designation: String,
  quote: { type: String, required: [true, 'Quote is required'], maxlength: 800 },
  sample: { type: Boolean, default: false }, // shown as "Sample" on the site
  published: { type: Boolean, default: false },
}, { timestamps: true }));
