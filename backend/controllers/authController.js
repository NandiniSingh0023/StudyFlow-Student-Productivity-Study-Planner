import User from '../models/User.js';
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

  res.status(201).json({
    success: true,
    message: 'Student account registered successfully',
    data: {
      token,
      user: user.toJSON(),
    },
  });
});
