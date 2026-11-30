import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../server.js';
import connectDB from '../config/db.js';
import Admin, { hashPassword } from '../models/Admin.js';
import Service from '../models/Service.js';
import Project from '../models/Project.js';
import Job from '../models/Job.js';

let adminCookie = '';
const TEST_ADMIN = {
  name: 'Test Auditor',
  email: 'test_auditor@janmat360.in',
  password: 'TestPassword123!',
};

beforeAll(async () => {
  await connectDB();

  // Create test admin
  await Admin.deleteOne({ email: TEST_ADMIN.email });
  const pw = await hashPassword(TEST_ADMIN.password);
  await Admin.create({
    name: TEST_ADMIN.name,
    email: TEST_ADMIN.email,
    password: pw,
  });

  // Login to get cookie
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: TEST_ADMIN.email, password: TEST_ADMIN.password });
  
  expect(res.status).toBe(200);
  const cookies = res.headers['set-cookie'];
  if (cookies) {
    adminCookie = cookies[0];
  }
});

afterAll(async () => {
  await Admin.deleteOne({ email: TEST_ADMIN.email });
  await Service.deleteMany({ title: /^Test Audit Service/ });
  await Project.deleteMany({ title: /^Test Audit Project/ });
  await Job.deleteMany({ title: /^Test Audit Job/ });
  await mongoose.disconnect();
});

describe('1. Health and Public Endpoints', () => {
  it('GET /api/health should return ok: true', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('GET /api/services should return published services with pagination', async () => {
    const res = await request(app).get('/api/services');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    expect(typeof res.body.total).toBe('number');
  });

  it('GET /api/projects should only return published projects for public', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    res.body.items.forEach((p) => {
      expect(p.published).toBe(true);
    });
  });

  it('GET /api/jobs should only return published jobs for public', async () => {
    const res = await request(app).get('/api/jobs');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
    res.body.items.forEach((j) => {
      expect(j.published).toBe(true);
    });
  });
});

describe('2. Authentication and Authorization', () => {
  it('POST /api/auth/login fails with invalid password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_ADMIN.email, password: 'WrongPassword' });
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me returns 401 when no cookie is provided', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me returns admin data when valid cookie is provided', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.admin).toBeDefined();
    expect(res.body.admin.email).toBe(TEST_ADMIN.email);
    expect(res.body.admin.password).toBeUndefined(); // Sensitive field not leaked
  });
});

describe('3. Public Submissions (Contact & Consultation)', () => {
  it('POST /api/contacts succeeds with valid input', async () => {
    const res = await request(app)
      .post('/api/contacts')
      .send({
        name: 'Constituency Rep',
        email: 'voter_rep@example.com',
        phone: '+91 98765 43210',
        subject: 'Baseline Survey Inquiry',
        message: 'Requesting diagnostic constituency assessment for upcoming assembly election.',
      });
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Received');
  });

  it('POST /api/contacts rejects missing message with 400', async () => {
    const res = await request(app)
      .post('/api/contacts')
      .send({
        name: 'Incomplete Rep',
        email: 'rep@example.com',
      });
    expect(res.status).toBe(400);
  });

  it('POST /api/consultations succeeds with valid input', async () => {
    const res = await request(app)
      .post('/api/consultations')
      .send({
        name: 'Campaign Strategist',
        email: 'strategist@example.com',
        phone: '9876543210',
        service: 'Election Research & Analysis',
        date: '2026-12-15',
        time: '14:00',
        requirements: 'Assembly seat feasibility assessment.',
      });
    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Received');
  });

  it('POST /api/applications rejects submission without resume', async () => {
    const res = await request(app)
      .post('/api/applications')
      .field('name', 'Job Applicant')
      .field('email', 'applicant@example.com')
      .field('phone', '9876543210')
      .field('job', new mongoose.Types.ObjectId().toString());
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/attach your resume/i);
  });
});

describe('4. Admin CRUD and Visibility Scoping', () => {
  let createdServiceId = '';

  it('POST /api/services requires admin auth (401 without cookie)', async () => {
    const res = await request(app)
      .post('/api/services')
      .send({ title: 'Unauthorized Service' });
    expect(res.status).toBe(401);
  });

  it('POST /api/services creates draft when admin is authenticated', async () => {
    const res = await request(app)
      .post('/api/services')
      .set('Cookie', adminCookie)
      .send({
        title: 'Test Audit Service Draft',
        short: 'Draft service for automated testing.',
        published: false,
      });
    expect(res.status).toBe(201);
    expect(res.body._id).toBeDefined();
    expect(res.body.slug).toBe('test-audit-service-draft');
    createdServiceId = res.body._id;
  });

  it('Public GET /api/services does not include unpublished draft', async () => {
    const res = await request(app).get('/api/services?limit=100');
    expect(res.status).toBe(200);
    const found = res.body.items.some((s) => s._id === createdServiceId);
    expect(found).toBe(false);
  });

  it('Admin GET /api/services includes unpublished draft', async () => {
    const res = await request(app)
      .get('/api/services?limit=100')
      .set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    const found = res.body.items.some((s) => s._id === createdServiceId);
    expect(found).toBe(true);
  });

  it('Admin DELETE /api/services deletes service', async () => {
    const res = await request(app)
      .delete(`/api/services/${createdServiceId}`)
      .set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Deleted');
  });
});

describe('5. Upload Validation and Security', () => {
  it('POST /api/media/upload rejects executable / invalid MIME type file', async () => {
    const res = await request(app)
      .post('/api/media/upload')
      .set('Cookie', adminCookie)
      .attach('file', Buffer.from('#!/bin/bash\necho bad'), 'malicious.sh');
    expect(res.status).toBe(400);
  });

  it('GET /api/applications/:id/resume is protected against public access', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/applications/${fakeId}/resume`);
    expect(res.status).toBe(401);
  });
});
