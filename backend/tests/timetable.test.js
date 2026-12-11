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
const { default: StudySession } = await import('../models/StudySession.js');
const { default: Task } = await import('../models/Task.js');
const { default: Activity } = await import('../models/Activity.js');

let mongoServer;

function toLocalDateStr(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function registerStudent(name, email) {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'password123',
  });
  return res.body.data;
}

describe('Study Timetable CRUD, Cascade & Isolation API', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Subject.deleteMany({}),
      StudySession.deleteMany({}),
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

  it('rejects unauthenticated requests to /api/timetable with 401', async () => {
    const res = await request(app).get('/api/timetable');
    assert.equal(res.status, 401);
  });

  it('rejects invalid time ranges (endTime <= startTime) with 400', async () => {
    const { token } = await registerStudent('Student A', 'ttval@college.edu');
    const subj = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Operating Systems' });

    const res = await request(app)
      .post('/api/timetable')
      .set('Authorization', `Bearer ${token}`)
      .send({
        subjectId: subj.body.data.subject._id,
        title: 'Invalid Block',
        date: toLocalDateStr(),
        startTime: '15:00',
        endTime: '14:00',
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('supports create, date-range query, upcoming, update, delete, and cascade cleanup', async () => {
    const { token } = await registerStudent('Student A', 'ttcrud@college.edu');
    const subjRes = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Computer Networks', color: '#2563eb' });
    const subjectId = subjRes.body.data.subject._id;

    const todayStr = toLocalDateStr();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = toLocalDateStr(tomorrow);

    const createToday = await request(app)
      .post('/api/timetable')
      .set('Authorization', `Bearer ${token}`)
      .send({
        subjectId,
        title: 'TCP Congestion Control',
        date: todayStr,
        startTime: '22:00',
        endTime: '23:30',
        notes: 'RFC summary',
      });
    assert.equal(createToday.status, 201);
    const sessionId = createToday.body.data.session._id;

    const createFuture = await request(app)
      .post('/api/timetable')
      .set('Authorization', `Bearer ${token}`)
      .send({
        subjectId,
        title: 'Routing Algorithms',
        date: tomorrowStr,
        startTime: '09:00',
        endTime: '10:30',
      });
    assert.equal(createFuture.status, 201);

    // Query range covering today and tomorrow
    const listRes = await request(app)
      .get(`/api/timetable?startDate=${todayStr}&endDate=${tomorrowStr}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.count, 2);

    // Upcoming endpoint
    const upcRes = await request(app)
      .get('/api/timetable/upcoming')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(upcRes.status, 200);
    assert.ok(upcRes.body.count >= 1);

    // Dashboard todaySchedule sync
    const dashRes = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(dashRes.body.data.todaySchedule.length, 1);

    // Update session
    const updRes = await request(app)
      .put(`/api/timetable/${sessionId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'TCP/UDP Deep Dive' });
    assert.equal(updRes.status, 200);
    assert.equal(updRes.body.data.session.title, 'TCP/UDP Deep Dive');

    // Delete single session
    const delRes = await request(app)
      .delete(`/api/timetable/${sessionId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delRes.status, 200);

    // Cascade delete remaining StudySession when deleting Subject
    const delSubj = await request(app)
      .delete(`/api/subjects/${subjectId}`)
      .set('Authorization', `Bearer ${token}`);
    assert.equal(delSubj.status, 200);

    const remainingSessions = await request(app)
      .get('/api/timetable')
      .set('Authorization', `Bearer ${token}`);
    assert.equal(remainingSessions.body.count, 0);
  });

  it('enforces cross-user isolation on timetable sessions', async () => {
    const studentA = await registerStudent('Student A', 'ttisoa@college.edu');
    const studentB = await registerStudent('Student B', 'ttisob@college.edu');

    const subjA = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({ name: 'Math' });

    const sessA = await request(app)
      .post('/api/timetable')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({
        subjectId: subjA.body.data.subject._id,
        title: 'Linear Algebra',
        date: toLocalDateStr(),
        startTime: '10:00',
        endTime: '11:00',
      });
    const sessionId = sessA.body.data.session._id;

    const listB = await request(app)
      .get('/api/timetable')
      .set('Authorization', `Bearer ${studentB.token}`);
    assert.equal(listB.body.count, 0);

    const updB = await request(app)
      .put(`/api/timetable/${sessionId}`)
      .set('Authorization', `Bearer ${studentB.token}`)
      .send({ title: 'Tampered' });
    assert.equal(updB.status, 404);

    const delB = await request(app)
      .delete(`/api/timetable/${sessionId}`)
      .set('Authorization', `Bearer ${studentB.token}`);
    assert.equal(delB.status, 404);
  });
});
