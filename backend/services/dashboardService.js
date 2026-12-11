import mongoose from 'mongoose';
import { getRecentActivities } from './activityService.js';
import {
  buildDailyBuckets,
  calculateSessionHours,
  getDayBounds,
  toLocalDateKey,
} from '../utils/dateHelpers.js';

export async function getDashboardData(userId) {
  const now = new Date();
  const { start: todayStart, end: todayEnd } = getDayBounds(now);

  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6);

  const TaskModel = mongoose.models.Task || null;
  const StudySessionModel = mongoose.models.StudySession || null;

  let summary = {
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    completionPercentage: 0,
  };

  let todaySchedule = [];
  const weeklyProductivity = buildDailyBuckets(7, now);
  const weekMap = new Map(weeklyProductivity.map((entry) => [entry.date, entry]));

  if (TaskModel) {
    const [totalTasks, completedTasks, pendingTasks, overdueTasks, completedInWeek] =
      await Promise.all([
        TaskModel.countDocuments({ userId }),
        TaskModel.countDocuments({ userId, status: 'completed' }),
        TaskModel.countDocuments({ userId, status: { $ne: 'completed' } }),
        TaskModel.countDocuments({
          userId,
          status: { $ne: 'completed' },
          dueDate: { $lt: todayStart },
        }),
        TaskModel.find({
          userId,
          status: 'completed',
          completedAt: { $gte: weekStart, $lte: todayEnd },
        })
          .select('completedAt')
          .lean(),
      ]);

    const completionPercentage =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    summary = {
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      completionPercentage,
    };

    for (const item of completedInWeek) {
      if (!item.completedAt) continue;
      const bucket = weekMap.get(toLocalDateKey(item.completedAt));
      if (bucket) {
        bucket.completedTasks += 1;
      }
    }
  }

  if (StudySessionModel) {
    const sessionQuery = StudySessionModel.find({
      userId,
      date: { $gte: todayStart, $lte: todayEnd },
    }).sort({ startTime: 1 });

    if (mongoose.models.Subject) {
      sessionQuery.populate('subjectId', 'name color');
    }

    const [todaysDocs, weekSessions] = await Promise.all([
      sessionQuery.lean(),
      StudySessionModel.find({
        userId,
        date: { $gte: weekStart, $lte: todayEnd },
      })
        .select('date startTime endTime')
        .lean(),
    ]);

    todaySchedule = todaysDocs;

    for (const session of weekSessions) {
      const bucket = weekMap.get(toLocalDateKey(session.date));
      if (bucket) {
        bucket.studyHours = Number(
          (
            bucket.studyHours +
            calculateSessionHours(session.startTime, session.endTime)
          ).toFixed(2)
        );
      }
    }
  }

  const recentActivities = await getRecentActivities(userId, 8);

  return {
    summary,
    todaySchedule,
    weeklyProductivity,
    recentActivities,
  };
}

export async function getNotificationsData(userId, preferences = {}) {
  const now = new Date();
  const { start: todayStart, end: todayEnd } = getDayBounds(now);
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  const notifications = [];
  const TaskModel = mongoose.models.Task || null;
  const StudySessionModel = mongoose.models.StudySession || null;
  const showOverdue = preferences?.overdueAlerts !== false;

  if (TaskModel && showOverdue) {
    const overdueTasks = await TaskModel.find({
      userId,
      status: { $ne: 'completed' },
      dueDate: { $lt: todayStart },
    })
      .sort({ dueDate: 1 })
      .limit(5)
      .select('title dueDate priority')
      .lean();

    for (const task of overdueTasks) {
      notifications.push({
        id: `overdue-${task._id}`,
        type: 'overdue',
        title: task.title,
        subtitle: `Overdue since ${new Date(task.dueDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })}`,
        to: '/tasks',
      });
    }
  }

  if (StudySessionModel) {
    const upcomingQuery = StudySessionModel.find({
      userId,
      date: { $gte: todayStart, $lte: todayEnd },
      startTime: { $gte: currentTime },
    })
      .sort({ startTime: 1 })
      .limit(5);

    if (mongoose.models.Subject) {
      upcomingQuery.populate('subjectId', 'name');
    }

    const upcomingSessions = await upcomingQuery.lean();
    for (const session of upcomingSessions) {
      const subjectLabel = session.subjectId?.name
        ? `${session.subjectId.name} • `
        : '';
      notifications.push({
        id: `session-${session._id}`,
        type: 'session',
        title: session.title,
        subtitle: `${subjectLabel}Today ${session.startTime} – ${session.endTime}`,
        to: '/timetable',
      });
    }
  }

  return notifications;
}
