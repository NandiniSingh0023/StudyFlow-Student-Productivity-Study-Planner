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
const { default: StudySession } = await import('../models/StudySession.js');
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

describe('Analytics & Profile/Settings API', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      Subject.deleteMany({}),
      Task.deleteMany({}),
      StudySession.deleteMany({}),
      Activity.deleteMany({}),
    ]);
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('computes real analytics from database records with user isolation', async () => {
    const studentA = await registerStudent('Student A', 'ana@college.edu');
    const studentB = await registerStudent('Student B', 'anb@college.edu');

    const subjRes = await request(app)
      .post('/api/subjects')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({ name: 'Algorithms', color: '#4f46e5' });
    const subjId = subjRes.body.data.subject._id;

    const todayStr = toLocalDateStr();
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 2);

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({
        title: 'Graph Homework',
        subjectId: subjId,
        status: 'completed',
        dueDate: todayStr,
      });
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({
        title: 'DP Worksheet',
        subjectId: subjId,
        status: 'pending',
        dueDate: pastDate.toISOString(),
      });

    await request(app)
      .post('/api/timetable')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({
        subjectId: subjId,
        title: 'Algorithms Practice',
        date: todayStr,
        startTime: '09:00',
        endTime: '11:30',
      });

    const ovA = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${studentA.token}`);
    assert.equal(ovA.status, 200);
    assert.equal(ovA.body.data.taskBreakdown.total, 2);
    assert.equal(ovA.body.data.taskBreakdown.completed, 1);
    assert.equal(ovA.body.data.taskBreakdown.overdue, 1);
    assert.equal(ovA.body.data.taskBreakdown.completionRate, 50);
    assert.equal(ovA.body.data.highlights.totalStudyHoursWeek, 2.5);

    const subjAnalyticsA = await request(app)
      .get('/api/analytics/subjects')
      .set('Authorization', `Bearer ${studentA.token}`);
    assert.equal(subjAnalyticsA.status, 200);
    assert.equal(subjAnalyticsA.body.data.subjects[0].studyHours, 2.5);
    assert.equal(subjAnalyticsA.body.data.subjects[0].completionPercentage, 50);

    const trendsA = await request(app)
      .get('/api/analytics/trends')
      .set('Authorization', `Bearer ${studentA.token}`);
    assert.equal(trendsA.status, 200);
    assert.equal(trendsA.body.data.dailyProductivity.length, 14);
    assert.equal(trendsA.body.data.monthlyCompletion.length, 6);

    // Student B should see zero metrics
    const ovB = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${studentB.token}`);
    assert.equal(ovB.body.data.taskBreakdown.total, 0);
    assert.equal(ovB.body.data.highlights.totalStudyHoursWeek, 0);
  });

  it('updates profile, preferences (overdueAlerts), and password securely', async () => {
    const studentA = await registerStudent('Nandini', 'prof@college.edu');
    await registerStudent('Other Student', 'taken@college.edu');

    // Create an overdue task
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 2);
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({
        title: 'Overdue Task',
        dueDate: yesterday.toISOString(),
      });

    // Overdue alert shows up initially
    const notifOn = await request(app)
      .get('/api/dashboard/notifications')
      .set('Authorization', `Bearer ${studentA.token}`);
    assert.equal(notifOn.body.data.notifications.length, 1);

    // Duplicate email rejected with 409
    const dupEmail = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({ email: 'taken@college.edu' });
    assert.equal(dupEmail.status, 409);

    // Update profile & disable overdueAlerts
    const profRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({
        name: 'Nandini Singh',
        semester: 'Semester 3 CS',
        bio: 'Building StudyFlow',
        preferences: {
          dailyStudyGoalHours: 6,
          dailyTaskGoal: 8,
          overdueAlerts: false,
          compactView: true,
        },
      });
    assert.equal(profRes.status, 200);
    assert.equal(profRes.body.data.user.name, 'Nandini Singh');
    assert.equal(profRes.body.data.user.preferences.overdueAlerts, false);
    assert.equal(profRes.body.data.user.preferences.compactView, true);

    // Overdue alert suppressed after preference disabled
    const notifOff = await request(app)
      .get('/api/dashboard/notifications')
      .set('Authorization', `Bearer ${studentA.token}`);
    assert.equal(notifOff.body.data.notifications.length, 0);

    // Wrong current password -> 401
    const badPwd = await request(app)
      .put('/api/users/password')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword123',
      });
    assert.equal(badPwd.status, 401);

    // Valid password change -> 200 and new login succeeds
    const okPwd = await request(app)
      .put('/api/users/password')
      .set('Authorization', `Bearer ${studentA.token}`)
      .send({
        currentPassword: 'password123',
        newPassword: 'newpassword123',
      });
    assert.equal(okPwd.status, 200);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'prof@college.edu',
      password: 'newpassword123',
    });
    assert.equal(loginRes.status, 200);
  });
});
