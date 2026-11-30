import mongoose from 'mongoose';
export default async function connectDB() {
  const uri = (process.env.MONGO_URI || process.env.MONGODB_URI || '').trim();
  if (!uri) throw new Error('MONGO_URI is not set. Please set MONGO_URI in your environment variables.');
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}
