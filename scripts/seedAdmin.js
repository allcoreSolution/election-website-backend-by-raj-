import 'dotenv/config';
import mongoose from 'mongoose';
import Admin, { hashPassword } from '../models/Admin.js';

const { ADMIN_NAME = 'Admin', ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (min 10 characters) in server/.env');
  process.exit(1);
}
await mongoose.connect(MONGO_URI);
if (await Admin.findOne({ email: ADMIN_EMAIL.toLowerCase() })) console.log('Admin already exists. Nothing changed.');
else {
  await Admin.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: await hashPassword(ADMIN_PASSWORD) });
  console.log(`Admin created: ${ADMIN_EMAIL}. Remove ADMIN_PASSWORD from .env now.`);
}
await mongoose.disconnect();
