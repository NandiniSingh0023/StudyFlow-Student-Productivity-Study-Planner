import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'studyflow_test_jwt_secret_key';
process.env.JWT_EXPIRES_IN = '1d';

const { default: app } = await import('../server.js');
const { default: User } = await import('../models/User.js');
const { default: Activity } = await import('../models/Activity.js');

let mongoServer;

describe('Authentication & Protected Routes API', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Activity.deleteMany({})]);
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  describe('POST /api/auth/register', () => {
    it('registers a student, hashes password, enforces student role, and returns JWT', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Nandini Singh',
        email: 'Nandini@College.edu',
        password: 'password123',
        role: 'admin',
      });

      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.ok(res.body.data.token);
      assert.equal(res.body.data.user.email, 'nandini@college.edu');
      assert.equal(res.body.data.user.role, 'student');
      assert.equal('password' in res.body.data.user, false);

      const stored = await User.findOne({ email: 'nandini@college.edu' }).select(
        '+password'
      );
      assert.ok(stored);
      assert.notEqual(stored.password, 'password123');
      assert.ok(stored.password.startsWith('$2'));
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Student One',
        email: 'dup@college.edu',
        password: 'password123',
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'Student Two',
        email: 'dup@college.edu',
        password: 'password123',
      });

      assert.equal(res.status, 409);
      assert.equal(res.body.success, false);
    });

    it('rejects invalid input payload with 400 validation errors', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });

      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
      assert.ok(Array.isArray(res.body.errors));
      assert.equal(res.body.errors.length, 3);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Nandini Singh',
        email: 'login@college.edu',
        password: 'password123',
      });
    });

    it('authenticates valid credentials and returns JWT', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'login@college.edu',
        password: 'password123',
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(res.body.data.token);
      assert.equal(res.body.data.user.email, 'login@college.edu');
      assert.equal('password' in res.body.data.user, false);
    });

    it('rejects incorrect password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'login@college.edu',
        password: 'wrongpassword',
      });

      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    });
  });

  describe('Protected Routes (/api/auth/me & /api/auth/logout)', () => {
    it('blocks unauthenticated and invalid-token requests with 401', async () => {
      const missingRes = await request(app).get('/api/auth/me');
      assert.equal(missingRes.status, 401);

      const badRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      assert.equal(badRes.status, 401);
    });

    it('grants access to /me and /logout with a valid JWT', async () => {
      const regRes = await request(app).post('/api/auth/register').send({
        name: 'Protected Student',
        email: 'protected@college.edu',
        password: 'password123',
      });

      const token = regRes.body.data.token;

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      assert.equal(meRes.status, 200);
      assert.equal(meRes.body.data.user.email, 'protected@college.edu');
      assert.equal('password' in meRes.body.data.user, false);

      const logoutRes = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`);
      assert.equal(logoutRes.status, 200);
      assert.equal(logoutRes.body.success, true);

      const activities = await Activity.find({
        userId: regRes.body.data.user._id,
      }).sort({ createdAt: 1 });
      assert.equal(activities.length, 2);
      assert.equal(activities[0].action, 'AUTH_REGISTERED');
      assert.equal(activities[1].action, 'AUTH_LOGOUT');
    });
  });
});
