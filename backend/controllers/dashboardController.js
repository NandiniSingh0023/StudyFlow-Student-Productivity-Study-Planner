import asyncHandler from '../utils/asyncHandler.js';
import {
  getDashboardData,
  getNotificationsData,
} from '../services/dashboardService.js';

// @desc    Get aggregated student dashboard summary
// @route   GET /api/dashboard
// @access  Private
export const getDashboardSummary = asyncHandler(async (req, res) => {
  const data = await getDashboardData(req.user._id);

  res.status(200).json({
    success: true,
    data,
  });
});

// @desc    Get active overdue tasks & upcoming today's sessions
// @route   GET /api/dashboard/notifications
// @access  Private
export const getDashboardNotifications = asyncHandler(async (req, res) => {
  const notifications = await getNotificationsData(
    req.user._id,
    req.user.preferences
  );

  res.status(200).json({
    success: true,
    data: { notifications },
  });
});
