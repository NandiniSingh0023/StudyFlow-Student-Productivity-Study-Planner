import User from '../models/User.js';
import { logActivity } from '../services/activityService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

// @desc    Update authenticated student's profile and study preferences
// @route   PUT /api/users/profile
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, 'User account not found');
  }

  const { name, email, semester, bio, preferences } = req.body;

  if (email !== undefined) {
    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail !== user.email) {
      const existing = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      }).lean();
      if (existing) {
        throw new ApiError(409, 'This email address is already in use');
      }
      user.email = normalizedEmail;
    }
  }

  if (name !== undefined) user.name = name.trim();
  if (semester !== undefined) user.semester = semester.trim();
  if (bio !== undefined) user.bio = bio.trim();

  if (preferences && typeof preferences === 'object') {
    if (preferences.dailyStudyGoalHours !== undefined) {
      user.preferences.dailyStudyGoalHours = Number(preferences.dailyStudyGoalHours);
    }
    if (preferences.dailyTaskGoal !== undefined) {
      user.preferences.dailyTaskGoal = Number(preferences.dailyTaskGoal);
    }
    if (preferences.overdueAlerts !== undefined) {
      user.preferences.overdueAlerts = Boolean(preferences.overdueAlerts);
    }
    if (preferences.compactView !== undefined) {
      user.preferences.compactView = Boolean(preferences.compactView);
    }
  }

  await user.save();

  await logActivity({
    userId: user._id,
    action: 'PROFILE_UPDATED',
    description: 'Updated profile details and study preferences',
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: user.toJSON() },
  });
});

// @desc    Change authenticated student's password
// @route   PUT /api/users/password
// @access  Private
export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User account not found');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  if (currentPassword === newPassword) {
    throw new ApiError(
      400,
      'New password must be different from your current password'
    );
  }

  user.password = newPassword;
  await user.save();

  await logActivity({
    userId: user._id,
    action: 'PASSWORD_UPDATED',
    description: 'Updated account password',
  });

  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
  });
});
