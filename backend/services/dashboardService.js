import mongoose from 'mongoose';
import { getRecentActivities } from './activityService.js';

function getStartAndEndOfDay(referenceDate = new Date()) {
  const start = new Date(referenceDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(referenceDate);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

function buildEmptyWeekDays(referenceDate = new Date()) {
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(referenceDate);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    const isoDate = date.toISOString().slice(0, 10);
    days.push({
      date: isoDate,
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      completedTasks: 0,
      studyHours: 0,
    });
  }
  return days;
}

function calculateDurationHours(startTime = '00:00', endTime = '00:00') {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  const diffMinutes = (eh * 60 + em) - (sh * 60 + sm);
  return diffMinutes > 0 ? Number((diffMinutes / 60).toFixed(2)) : 0;
}

export async function getDashboardData(userId) {
  const now = new Date();
  const { start: todayStart, end: todayEnd } = getStartAndEndOfDay(now);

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
  const weeklyProductivity = buildEmptyWeekDays(now);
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
      const key = new Date(item.completedAt).toISOString().slice(0, 10);
      const bucket = weekMap.get(key);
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
      const key = new Date(session.date).toISOString().slice(0, 10);
      const bucket = weekMap.get(key);
      if (bucket) {
        bucket.studyHours = Number(
          (
            bucket.studyHours +
            calculateDurationHours(session.startTime, session.endTime)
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

export async function getNotificationsData(userId) {
  const now = new Date();
  const { start: todayStart, end: todayEnd } = getStartAndEndOfDay(now);
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  const notifications = [];
  const TaskModel = mongoose.models.Task || null;
  const StudySessionModel = mongoose.models.StudySession || null;

  if (TaskModel) {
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
