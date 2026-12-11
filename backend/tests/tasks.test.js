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
const { default: Task } = await import('../models/Task.js');
const { default: Activity } = await import('../models/Activity.js');

let mongoServer;

async function registerStudent(name, email) {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'password123',
  });
  return res.body.data;
}

describe('Task Management CRUD & Isolation API', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Task.deleteMany({}),
      Activity.deleteMany({}),
    ]);
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('rejects unauthenticated requests to /api/tasks with 401', async () => {
    const res = await request(app).get('/api/tasks');
    assert.equal(res.status, 401);
  });

  it('validates task payload on creation (400)', async () => {
    const { token } = await registerStudent('Student A', 'val@college.edu');

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'A',
        priority: 'urgent',
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('supports create, search, filter, sort, update, toggle, delete, and dashboard sync', async () => {
    const { token, user } = await registerStudent('Student A', 'crud@college.edu');

    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 3);
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 4);

    // Create two tasks
    const res1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Operating Systems Lab',
        description: 'CPU scheduling report',
        priority: 'high',
        dueDate: futureDate.toISOString(),
      });
    assert.equal(res1.status, 201);

    const res2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'DBMS Normalization Worksheet',
        priority: 'low',
        dueDate: pastDate.toISOString(),
      });
    assert.equal(res2.status, 201);

    const task1Id = res1.body.data.task._id;

    // Sort by priority desc -> high before low
    const sortedRes = await request(app)
      .get('/api/tasks?sortBy=priority&order=desc')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(sortedRes.status, 200);
    assert.equal(sortedRes.body.count, 2);
    assert.deepEqual(
      sortedRes.body.data.tasks.map((t) => t.priority),
      ['high', 'low']
    );

    // Search + overdue filter
    const searchRes = await request(app)
      .get('/api/tasks?search=Scheduling')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(searchRes.body.count, 1);

    const overdueRes = await request(app)
      .get('/api/tasks?status=overdue')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(overdueRes.body.count, 1);
    assert.equal(overdueRes.body.data.tasks[0].title, 'DBMS Normalization Worksheet');

    // Update & toggle completion
    const updRes = await request(app)
      .put(`/api/tasks/${task1Id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Operating Systems Lab Final', priority: 'medium' });
    assert.equal(updRes.status, 200);
    assert.equal(updRes.body.data.task.title, 'Operating Systems Lab Final');

    const togRes = await request(app)
      .patch(`/api/tasks/${task1Id}/toggle`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(togRes.status, 200);
    assert.equal(togRes.body.data.task.status, 'completed');
    assert.ok(togRes.body.data.task.completedAt);

    // Dashboard reflects real counts (2 total, 1 completed, 1 pending, 1 overdue, 50%)
    const dashRes = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(dashRes.status, 200);
    assert.deepEqual(dashRes.body.data.summary, {
      totalTasks: 2,
      completedTasks: 1,
      pendingTasks: 1,
      overdueTasks: 1,
      completionPercentage: 50,
    });

    // Delete task
    const delRes = await request(app)
      .delete(`/api/tasks/${task1Id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    const getDeleted = await request(app)
      .get(`/api/tasks/${task1Id}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(getDeleted.status, 404);

    // Activities recorded for user
    const activities = await Activity.find({ userId: user._id });
    assert.ok(activities.some((a) => a.action === 'TASK_CREATED'));
    assert.ok(activities.some((a) => a.action === 'TASK_COMPLETED'));
    assert.ok(activities.some((a) => a.action === 'TASK_DELETED'));
  });

  it('enforces strict user data isolation across students', async () => {
    const studentA = await registerStudent('Student A', 'isoa@college.edu');
    const studentB = await registerStudent('Student B', 'isob@college.edu');

    const created = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({
        title: 'Private Task A',
        dueDate: new Date().toISOString(),
      });

    const taskId = created.body.data.task._id;

    // Student B listing should be empty
    const listB = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${studentB.token}`);
    assert.equal(listB.status, 200);
    assert.equal(listB.body.count, 0);

    // Student B cannot get, update, toggle, or delete Student A's task
    const getB = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${studentB.token}`);
    assert.equal(getB.status, 404);

    const putB = await request(app)
      .put(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${studentB.token}`)
      .send({ title: 'Tampered' });
    assert.equal(putB.status, 404);

    const toggleB = await request(app)
      .patch(`/api/tasks/${taskId}/toggle`)
      .set('Authorization', `Bearer ${studentB.token}`);
    assert.equal(toggleB.status, 404);

    const delB = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${studentB.token}`);
    assert.equal(delB.status, 404);
  });
});
