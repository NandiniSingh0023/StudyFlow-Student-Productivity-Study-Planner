import express from 'express';
import { body } from 'express-validator';
import { updatePassword, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

const profileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Name must be between 2 and 60 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('semester')
    .optional()
    .trim()
    .isLength({ max: 40 })
    .withMessage('Semester cannot exceed 40 characters'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Bio cannot exceed 200 characters'),
  body('preferences.dailyStudyGoalHours')
    .optional()
    .isInt({ min: 1, max: 16 })
    .withMessage('Daily study goal must be between 1 and 16 hours'),
  body('preferences.dailyTaskGoal')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Daily task goal must be between 1 and 50'),
  body('preferences.overdueAlerts')
    .optional()
    .isBoolean()
    .withMessage('overdueAlerts must be boolean'),
  body('preferences.compactView')
    .optional()
    .isBoolean()
    .withMessage('compactView must be boolean'),
];

const passwordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters'),
];

router.put('/profile', profileValidation, validateRequest, updateProfile);
router.put('/password', passwordValidation, validateRequest, updatePassword);

export default router;
