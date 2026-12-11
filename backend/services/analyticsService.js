import StudySession from '../models/StudySession.js';
import Subject from '../models/Subject.js';
import Task from '../models/Task.js';
import {
  buildDailyBuckets,
  calculateSessionHours,
  getDayBounds,
  toLocalDateKey,
} from '../utils/dateHelpers.js';

export async function getAnalyticsOverview(userId) {
  const now = new Date();
  const { start: todayStart, end: todayEnd } = getDayBounds(now);
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6);

  const [
    totalTasks,
    completedTasks,
    inProgressTasks,
    pendingOnlyTasks,
    overdueTasks,
    completedInWeek,
    sessionsInWeek,
  ] = await Promise.all([
    Task.countDocuments({ userId }),
    Task.countDocuments({ userId, status: 'completed' }),
    Task.countDocuments({ userId, status: 'in-progress' }),
    Task.countDocuments({ userId, status: 'pending' }),
    Task.countDocuments({
      userId,
      status: { $ne: 'completed' },
      dueDate: { $lt: todayStart },
    }),
    Task.find({
      userId,
      status: 'completed',
      completedAt: { $gte: weekStart, $lte: todayEnd },
    })
      .select('completedAt')
      .lean(),
    StudySession.find({
      userId,
      date: { $gte: weekStart, $lte: todayEnd },
    })
      .select('date startTime endTime')
      .lean(),
  ]);

  const weeklyStudyActivity = buildDailyBuckets(7, now);
  const bucketMap = new Map(weeklyStudyActivity.map((item) => [item.date, item]));

  for (const task of completedInWeek) {
    if (!task.completedAt) continue;
    const bucket = bucketMap.get(toLocalDateKey(task.completedAt));
    if (bucket) bucket.completedTasks += 1;
  }

  for (const session of sessionsInWeek) {
    const bucket = bucketMap.get(toLocalDateKey(session.date));
    if (bucket) {
      bucket.studyHours = Number(
        (
          bucket.studyHours +
          calculateSessionHours(session.startTime, session.endTime)
        ).toFixed(2)
      );
    }
  }

  const totalStudyHoursWeek = Number(
    weeklyStudyActivity
      .reduce((sum, item) => sum + item.studyHours, 0)
      .toFixed(2)
  );
  const totalCompletedWeek = weeklyStudyActivity.reduce(
    (sum, item) => sum + item.completedTasks,
    0
  );

  return {
    taskBreakdown: {
      total: totalTasks,
      completed: completedTasks,
      pending: pendingOnlyTasks,
      inProgress: inProgressTasks,
      remaining: totalTasks - completedTasks,
      overdue: overdueTasks,
      completionRate:
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    },
    weeklyStudyActivity,
    highlights: {
      totalStudyHoursWeek,
      totalCompletedWeek,
    },
  };
}

export async function getSubjectProgressAnalytics(userId) {
  const [subjects, taskAgg, sessions] = await Promise.all([
    Subject.find({ userId }).sort({ name: 1 }).lean(),
    Task.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$subjectId',
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
        },
      },
    ]),
    StudySession.find({ userId })
      .select('subjectId startTime endTime')
      .lean(),
  ]);

  const taskMap = new Map(
    taskAgg.map((row) => [row._id ? String(row._id) : 'general', row])
  );

  const hoursMap = new Map();
  for (const session of sessions) {
    const key = String(session.subjectId);
    const prev = hoursMap.get(key) || 0;
    hoursMap.set(
      key,
      Number(
        (prev + calculateSessionHours(session.startTime, session.endTime)).toFixed(2)
      )
    );
  }

  const subjectAnalytics = subjects.map((subject) => {
    const key = String(subject._id);
    const counts = taskMap.get(key) || { totalTasks: 0, completedTasks: 0 };
    const pendingTasks = counts.totalTasks - counts.completedTasks;
    const completionPercentage =
      counts.totalTasks > 0
        ? Math.round((counts.completedTasks / counts.totalTasks) * 100)
        : 0;

    return {
      subjectId: key,
      name: subject.name,
      color: subject.color,
      totalTasks: counts.totalTasks,
      completedTasks: counts.completedTasks,
      pendingTasks,
      completionPercentage,
      studyHours: hoursMap.get(key) || 0,
    };
  });

  const generalCounts = taskMap.get('general');
  if (generalCounts && generalCounts.totalTasks > 0) {
    subjectAnalytics.push({
      subjectId: 'general',
      name: 'General',
      color: '#64748B',
      totalTasks: generalCounts.totalTasks,
      completedTasks: generalCounts.completedTasks,
      pendingTasks: generalCounts.totalTasks - generalCounts.completedTasks,
      completionPercentage: Math.round(
        (generalCounts.completedTasks / generalCounts.totalTasks) * 100
      ),
      studyHours: 0,
    });
  }

  return subjectAnalytics;
}

export async function getProductivityTrends(userId) {
  const now = new Date();
  const { start: todayStart, end: todayEnd } = getDayBounds(now);

  const fourteenDaysAgo = new Date(todayStart);
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);

  const sixMonthsStart = new Date(now.getFullYear(), now.getMonth() - 5, 1, 0, 0, 0, 0);

  const [recentCompleted, recentSessions, monthlyTasks] = await Promise.all([
    Task.find({
      userId,
      status: 'completed',
      completedAt: { $gte: fourteenDaysAgo, $lte: todayEnd },
    })
      .select('completedAt')
      .lean(),
    StudySession.find({
      userId,
      date: { $gte: fourteenDaysAgo, $lte: todayEnd },
    })
      .select('date startTime endTime')
      .lean(),
    Task.find({
      userId,
      $or: [
        { createdAt: { $gte: sixMonthsStart, $lte: todayEnd } },
        { completedAt: { $gte: sixMonthsStart, $lte: todayEnd } },
      ],
    })
      .select('createdAt completedAt status')
      .lean(),
  ]);

  const dailyProductivity = buildDailyBuckets(14, now);
  const dailyMap = new Map(dailyProductivity.map((d) => [d.date, d]));

  for (const task of recentCompleted) {
    if (!task.completedAt) continue;
    const bucket = dailyMap.get(toLocalDateKey(task.completedAt));
    if (bucket) bucket.completedTasks += 1;
  }

  for (const session of recentSessions) {
    const bucket = dailyMap.get(toLocalDateKey(session.date));
    if (bucket) {
      bucket.studyHours = Number(
        (
          bucket.studyHours +
          calculateSessionHours(session.startTime, session.endTime)
        ).toFixed(2)
      );
    }
  }

  const monthlyCompletion = [];
  const monthMap = new Map();
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const entry = {
      month: key,
      label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      createdTasks: 0,
      completedTasks: 0,
    };
    monthlyCompletion.push(entry);
    monthMap.set(key, entry);
  }

  for (const task of monthlyTasks) {
    if (task.createdAt) {
      const cDate = new Date(task.createdAt);
      const cKey = `${cDate.getFullYear()}-${String(cDate.getMonth() + 1).padStart(2, '0')}`;
      const bucket = monthMap.get(cKey);
      if (bucket) bucket.createdTasks += 1;
    }
    if (task.status === 'completed' && task.completedAt) {
      const doneDate = new Date(task.completedAt);
      const dKey = `${doneDate.getFullYear()}-${String(doneDate.getMonth() + 1).padStart(2, '0')}`;
      const bucket = monthMap.get(dKey);
      if (bucket) bucket.completedTasks += 1;
    }
  }

  return {
    dailyProductivity,
    monthlyCompletion,
  };
}
