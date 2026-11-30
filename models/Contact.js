import mongoose from 'mongoose';
export default mongoose.model('Contact', new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 100 },
  email: { type: String, required: [true, 'Email is required'], match: [/^[^@\s]+@[^@\s]+\.[^@\s]+$/, 'Enter a valid email address'], lowercase: true, trim: true },
  phone: { 
    type: String, 
    trim: true,
    validate: {
      validator: function(v) {
        return !v || /^[0-9+\-\s()]{7,18}$/.test(v);
      },
      message: 'Enter a valid phone number'
    }
  },
  organization: { type: String, trim: true, maxlength: 150 },
  subject: { type: String, required: [true, 'Subject is required'], trim: true, maxlength: 150 },
  message: { type: String, required: [true, 'Message is required'], minlength: [10, 'Message is too short'], maxlength: 3000 },
  status: { type: String, enum: ['New', 'In progress', 'Resolved'], default: 'New' },
}, { timestamps: true }));
