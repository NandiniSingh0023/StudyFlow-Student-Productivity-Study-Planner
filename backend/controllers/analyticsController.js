import asyncHandler from '../utils/asyncHandler.js';
import {
  getAnalyticsOverview,
  getProductivityTrends,
  getSubjectProgressAnalytics,
} from '../services/analyticsService.js';

// @desc    Get weekly study activity and completed vs pending task breakdown
// @route   GET /api/analytics/overview
// @access  Private
export const getOverview = asyncHandler(async (req, res) => {
  const data = await getAnalyticsOverview(req.user._id);
  res.status(200).json({ success: true, data });
});

// @desc    Get subject-wise task completion and study hour analytics
// @route   GET /api/analytics/subjects
// @access  Private
export const getSubjectAnalytics = asyncHandler(async (req, res) => {
  const subjects = await getSubjectProgressAnalytics(req.user._id);
  res.status(200).json({ success: true, data: { subjects } });
});

// @desc    Get 14-day daily productivity and 6-month task completion trends
// @route   GET /api/analytics/trends
// @access  Private
export const getTrends = asyncHandler(async (req, res) => {
  const data = await getProductivityTrends(req.user._id);
  res.status(200).json({ success: true, data });
});
