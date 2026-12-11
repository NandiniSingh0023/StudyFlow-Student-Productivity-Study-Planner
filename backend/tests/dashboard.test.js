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

describe('Dashboard API', () => {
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

  it('rejects unauthenticated requests to /api/dashboard with 401', async () => {
    const res = await request(app).get('/api/dashboard');
    assert.equal(res.status, 401);
  });

  it('returns dashboard summary, weekly series, and user-isolated activities', async () => {
    const studentARes = await request(app).post('/api/auth/register').send({
      name: 'Student A',
      email: 'studenta@college.edu',
      password: 'password123',
    });
    const studentBRes = await request(app).post('/api/auth/register').send({
      name: 'Student B',
      email: 'studentb@college.edu',
      password: 'password123',
    });

    const tokenA = studentARes.body.data.token;

    // Log another activity for Student B to verify strict isolation
    await Activity.create({
      userId: studentBRes.body.data.user._id,
      action: 'TASK_CREATED',
      description: 'Private task for Student B',
    });

    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${tokenA}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const { summary, todaySchedule, weeklyProductivity, recentActivities } =
      res.body.data;
    assert.deepEqual(summary, {
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
      overdueTasks: 0,
      completionPercentage: 0,
    });
    assert.ok(Array.isArray(todaySchedule));
    assert.equal(weeklyProductivity.length, 7);
    assert.equal(recentActivities.length, 1);
    assert.equal(recentActivities[0].action, 'AUTH_REGISTERED');

    const notifRes = await request(app)
      .get('/api/dashboard/notifications')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(notifRes.status, 200);
    assert.deepEqual(notifRes.body.data.notifications, []);
  });
});
