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
const { default: Subject } = await import('../models/Subject.js');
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

describe('Subject Management & Task Linkage API', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Subject.deleteMany({}),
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

  it('rejects unauthenticated requests to /api/subjects with 401', async () => {
    const res = await request(app).get('/api/subjects');
    assert.equal(res.status, 401);
  });

  it('validates subject fields and blocks case-insensitive duplicates per student', async () => {
    const studentA = await registerStudent('Student A', 'subja@college.edu');
    const studentB = await registerStudent('Student B', 'subjb@college.edu');

    const badRes = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({ name: 'A', color: 'blue' });
    assert.equal(badRes.status, 400);

    const createdA = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({ name: 'Data Structures', color: '#2563eb' });
    assert.equal(createdA.status, 201);
    assert.equal(createdA.body.data.subject.color, '#2563EB');

    // Duplicate for same student -> 409
    const dupA = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({ name: 'data structures' });
    assert.equal(dupA.status, 409);

    // Same subject name allowed for another student -> 201
    const createdB = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${studentB.token}`)
      .send({ name: 'Data Structures', color: '#10b981' });
    assert.equal(createdB.status, 201);
  });

  it('tracks subject task completion stats and unlinks tasks on subject delete', async () => {
    const { token } = await registerStudent('Student A', 'stats@college.edu');

    const subjRes = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Database Systems', color: '#4f46e5', description: 'SQL & Indexing' });
    const subjectId = subjRes.body.data.subject._id;

    // Create 2 linked tasks (1 completed, 1 pending) + 1 general task
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'ER Diagram',
        subjectId,
        status: 'completed',
        dueDate: new Date().toISOString(),
      });
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'B+ Tree Assignment',
        subjectId,
        status: 'pending',
        dueDate: new Date().toISOString(),
      });
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'General Review',
        dueDate: new Date().toISOString(),
      });

    // Verify subject completion stats
    const listSubj = await request(app)
      .get('/api/subjects')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(listSubj.status, 200);
    assert.deepEqual(listSubj.body.data.subjects[0].stats, {
      totalTasks: 2,
      completedTasks: 1,
      pendingTasks: 1,
      completionPercentage: 50,
    });

    // Verify filtering tasks by subjectId & populated subject details
    const filteredTasks = await request(app)
      .get(`/api/tasks?subjectId=${subjectId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(filteredTasks.body.count, 2);
    assert.equal(filteredTasks.body.data.tasks[0].subjectId.name, 'Database Systems');

    // Update subject
    const updRes = await request(app)
      .put(`/api/subjects/${subjectId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'DBMS', color: '#10b981' });
    assert.equal(updRes.status, 200);
    assert.equal(updRes.body.data.subject.name, 'DBMS');

    // Delete subject -> tasks unlinked cleanly
    const delRes = await request(app)
      .delete(`/api/subjects/${subjectId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    const allTasks = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(allTasks.body.count, 3);
    assert.equal(
      allTasks.body.data.tasks.every((t) => t.subjectId === null),
      true
    );
  });

  it('prevents cross-user subject assignment, editing, and deletion', async () => {
    const studentA = await registerStudent('Student A', 'sisoa@college.edu');
    const studentB = await registerStudent('Student B', 'sisob@college.edu');

    const subjA = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({ name: 'Private Subject' });
    const subjId = subjA.body.data.subject._id;

    // Student B cannot attach Student A's subject to a task
    const crossTask = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${studentB.token}`)
      .send({
        title: 'Cross-tenant attempt',
        subjectId: subjId,
        dueDate: new Date().toISOString(),
      });
    assert.equal(crossTask.status, 404);

    // Student B cannot update or delete Student A's subject
    const putB = await request(app)
      .put(`/api/subjects/${subjId}`)
      .set('Authorization', `Bearer ${studentB.token}`)
      .send({ name: 'Hacked' });
    assert.equal(putB.status, 404);

    const delB = await request(app)
      .delete(`/api/subjects/${subjId}`)
      .set('Authorization', `Bearer ${studentB.token}`);
    assert.equal(delB.status, 404);
  });
});
