import User from '../models/User.js';
import { logActivity } from '../services/activityService.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register a new student account
// @route   POST /api/auth/register
// @access  Public
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  // Always assign default student role on public registration
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'student',
  });

  const token = generateToken(user);

  await logActivity({
    userId: user._id,
    action: 'AUTH_REGISTERED',
    description: 'Created StudyFlow student account',
  });

  res.status(201).json({
    success: true,
    message: 'Student account registered successfully',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});

// @desc    Authenticate student and return JWT
// @route   POST /api/auth/login
// @access  Public
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user);

  await logActivity({
    userId: user._id,
    action: 'AUTH_LOGIN',
    description: 'Signed in to StudyFlow',
  });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});

// @desc    Get currently authenticated student profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});

// @desc    Logout current user session
// @route   POST /api/auth/logout
// @access  Private
export const logout = asyncHandler(async (req, res) => {
  await logActivity({
    userId: req.user._id,
    action: 'AUTH_LOGOUT',
    description: 'Signed out of StudyFlow',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});
