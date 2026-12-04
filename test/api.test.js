import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'fs/promises';
import path from 'path';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../server.js';
import connectDB from '../config/db.js';
import Admin, { hashPassword } from '../models/Admin.js';
import Service from '../models/Service.js';
import Project from '../models/Project.js';
import Job from '../models/Job.js';
import Setting from '../models/Setting.js';

let adminCookie = '';
const TEST_ADMIN = {
  name: 'Test Auditor',
  email: 'test_auditor@matshakti.in',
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
  await Setting.deleteOne({ key: 'email_config', 'value.smtpPass': 'test-secret-pass' });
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

  it('Admin PUT /api/services/:id updates published status and reflects in published filter', async () => {
    // 1. Toggle to published = true
    const updateRes = await request(app)
      .put(`/api/services/${createdServiceId}`)
      .set('Cookie', adminCookie)
      .send({ published: true });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.published).toBe(true);

    // 2. Query with published=true
    const filterRes = await request(app)
      .get('/api/services?published=true')
      .set('Cookie', adminCookie);
    expect(filterRes.status).toBe(200);
    const foundInPublished = filterRes.body.items.some((s) => s._id === createdServiceId);
    expect(foundInPublished).toBe(true);

    // 3. Query with published=false should NOT include it
    const filterDraftRes = await request(app)
      .get('/api/services?published=false')
      .set('Cookie', adminCookie);
    expect(filterDraftRes.status).toBe(200);
    const foundInDraft = filterDraftRes.body.items.some((s) => s._id === createdServiceId);
    expect(foundInDraft).toBe(false);
  });

  it('Admin PUT /api/contacts/:id updates status to "In progress" and "Resolved"', async () => {
    // Create test contact
    const createRes = await request(app)
      .post('/api/contacts')
      .send({
        name: 'Action Button Tester',
        email: 'action_test@example.com',
        subject: 'Button Test Subject',
        message: 'Testing status update buttons in admin panel.',
      });
    expect(createRes.status).toBe(201);
    const contactId = createRes.body.id;

    // Update status to "In progress"
    const inProgressRes = await request(app)
      .put(`/api/contacts/${contactId}`)
      .set('Cookie', adminCookie)
      .send({ status: 'In progress' });
    expect(inProgressRes.status).toBe(200);
    expect(inProgressRes.body.status).toBe('In progress');

    // Update status to "Resolved"
    const resolvedRes = await request(app)
      .put(`/api/contacts/${contactId}`)
      .set('Cookie', adminCookie)
      .send({ status: 'Resolved' });
    expect(resolvedRes.status).toBe(200);
    expect(resolvedRes.body.status).toBe('Resolved');

    // Clean up
    await request(app).delete(`/api/contacts/${contactId}`).set('Cookie', adminCookie);
  });

  it('Admin PUT /api/consultations/:id updates status to "Confirmed"', async () => {
    // Create test consultation
    const createRes = await request(app)
      .post('/api/consultations')
      .send({
        name: 'Booking Tester',
        email: 'booking_tester@example.com',
        phone: '9876543210',
        service: 'Election Campaign War Room',
        date: '2026-12-20',
        time: '11:00 AM',
        requirements: 'Testing booking confirmation action.',
      });
    expect(createRes.status).toBe(201);
    const bookingId = createRes.body.id;

    // Update status to Confirmed
    const confirmRes = await request(app)
      .put(`/api/consultations/${bookingId}`)
      .set('Cookie', adminCookie)
      .send({ status: 'Confirmed' });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.status).toBe('Confirmed');

    // Clean up
    await request(app).delete(`/api/consultations/${bookingId}`).set('Cookie', adminCookie);
  });

  it('Admin PUT /api/settings/site updates and retrieves settings', async () => {
    const saveRes = await request(app)
      .put('/api/settings/site')
      .set('Cookie', adminCookie)
      .send({ value: { phone: '+91 98765 43210', tagline: '360° Political Intelligence' } });
    expect(saveRes.status).toBe(200);

    const getRes = await request(app).get('/api/settings/site');
    expect(getRes.status).toBe(200);
    expect(getRes.body.phone).toBe('+91 98765 43210');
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

  it('POST /api/media/upload persists image in MongoDB and serves /uploads/:filename even after disk removal', async () => {
    // 1x1 valid PNG binary
    const pngBytes = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64'
    );
    const upRes = await request(app)
      .post('/api/media/upload')
      .set('Cookie', adminCookie)
      .attach('file', pngBytes, 'persist-test.png');
    expect(upRes.status).toBe(201);
    const { _id, url, publicId } = upRes.body;
    expect(url).toMatch(/^\/uploads\/.+\.png$/);

    // Simulate Render ephemeral disk wipe
    await fs.unlink(path.join(process.cwd(), 'uploads', publicId)).catch(() => {});

    // Still serves 200 OK from MongoDB StoredFile fallback
    const getRes = await request(app).get(url);
    expect(getRes.status).toBe(200);
    expect(getRes.headers['content-type']).toContain('image/png');
    expect(Buffer.compare(getRes.body, pngBytes)).toBe(0);

    // Clean up removes both Media and StoredFile
    const delRes = await request(app).delete(`/api/media/${_id}`).set('Cookie', adminCookie);
    expect(delRes.status).toBe(200);

    const afterDel = await request(app).get(url);
    expect(afterDel.status).toBe(404);
  });
});

describe('6. Branded MatShakti Email Page Endpoints', () => {
  it('GET /api/email/status requires admin auth', async () => {
    const unauth = await request(app).get('/api/email/status');
    expect(unauth.status).toBe(401);

    const authRes = await request(app).get('/api/email/status').set('Cookie', adminCookie);
    expect(authRes.status).toBe(200);
    expect(typeof authRes.body.configured).toBe('boolean');
  });

  it('POST /api/email/preview renders MatShakti HTML page and escapes XSS', async () => {
    const res = await request(app)
      .post('/api/email/preview')
      .set('Cookie', adminCookie)
      .send({
        subject: 'Campaign Update',
        recipientName: 'Raj <script>alert(1)</script>',
        message: 'Testing MatShakti branded email layout.',
      });
    expect(res.status).toBe(200);
    expect(res.body.html).toContain('Mat');
    expect(res.body.html).toContain('Shakti');
    expect(res.body.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(res.body.html).not.toContain('<script>alert(1)</script>');
  });

  it('POST /api/email/send validates recipient email', async () => {
    const res = await request(app)
      .post('/api/email/send')
      .set('Cookie', adminCookie)
      .send({ to: 'invalid-email', subject: 'Test', message: 'Hello' });
    expect(res.status).toBe(400);
  });

  it('PUT /api/email/config saves configuration and never leaks secrets', async () => {
    const saveRes = await request(app)
      .put('/api/email/config')
      .set('Cookie', adminCookie)
      .send({
        provider: 'smtp',
        senderName: 'MatShakti',
        senderEmail: 'matshakti@gmail.com',
        notifyEmail: 'matshakti@gmail.com',
        smtpHost: 'smtp.gmail.com',
        smtpPort: 587,
        smtpUser: 'matshakti@gmail.com',
        smtpPass: 'test-secret-pass',
      });
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.from).toBe('MatShakti <matshakti@gmail.com>');
    expect(saveRes.body.hasPassword).toBe(true);
    expect(saveRes.body.smtpPass).toBeUndefined();

    const statusRes = await request(app).get('/api/email/status').set('Cookie', adminCookie);
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.smtpPass).toBeUndefined();
    expect(statusRes.body.apiKey).toBeUndefined();
  });
});

describe('6. Branded MatShakti Email Endpoints', () => {
  it('GET /api/email/status requires admin auth and returns config status', async () => {
    const unauth = await request(app).get('/api/email/status');
    expect(unauth.status).toBe(401);

    const res = await request(app).get('/api/email/status').set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    expect(typeof res.body.configured).toBe('boolean');
  });

  it('POST /api/email/preview renders MatShakti HTML email page and escapes HTML input', async () => {
    const res = await request(app)
      .post('/api/email/preview')
      .set('Cookie', adminCookie)
      .send({
        subject: 'Strategy Briefing',
        recipientName: 'Raj <script>alert(1)</script>',
        message: 'Confirmed slot for constituency telemetry.',
      });
    expect(res.status).toBe(200);
    expect(res.body.html).toContain('MatShakti');
    expect(res.body.html).not.toContain('<script>alert(1)</script>');
    expect(res.body.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('POST /api/email/send validates recipient email address', async () => {
    const res = await request(app)
      .post('/api/email/send')
      .set('Cookie', adminCookie)
      .send({ to: 'invalid-email', subject: 'Test', message: 'Hello' });
    expect(res.status).toBe(400);
  });
});
