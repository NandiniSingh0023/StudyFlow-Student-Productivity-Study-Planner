import Activity from '../models/Activity.js';

export async function logActivity({ userId, action, description }) {
  try {
    if (!userId || !action || !description) return null;
    return await Activity.create({ userId, action, description });
  } catch (error) {
    if (process.env.NODE_ENV !== 'test') {
      console.warn(`Activity logging failed (${action}): ${error.message}`);
    }
    return null;
  }
}

export async function getRecentActivities(userId, limit = 10) {
  return Activity.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
}
