import express from 'express';
import { body, param, query } from 'express-validator';
import {
  createTask,
  getTaskById,
  getTasks,
} from '../controllers/taskController.js';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Task title must be between 2 and 120 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('subjectId')
    .optional({ nullable: true, values: 'falsy' })
    .isMongoId()
    .withMessage('Invalid subject identifier'),
  body('priority')
    .optional()
    .isIn(TASK_PRIORITIES)
    .withMessage('Priority must be low, medium, or high'),
  body('status')
    .optional()
    .isIn(TASK_STATUSES)
    .withMessage('Status must be pending, in-progress, or completed'),
  body('dueDate')
    .notEmpty()
    .withMessage('Due date is required')
    .isISO8601()
    .withMessage('Due date must be a valid date'),
];

const listTasksValidation = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn([...TASK_STATUSES, 'overdue'])
    .withMessage('Invalid status filter'),
  query('priority')
    .optional({ values: 'falsy' })
    .isIn(TASK_PRIORITIES)
    .withMessage('Invalid priority filter'),
  query('subjectId')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Invalid subject filter'),
  query('sortBy')
    .optional({ values: 'falsy' })
    .isIn(['dueDate', 'priority', 'createdAt'])
    .withMessage('Invalid sort field'),
  query('order')
    .optional({ values: 'falsy' })
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
];

const taskIdValidation = [
  param('id').isMongoId().withMessage('Invalid task identifier'),
];

router
  .route('/')
  .get(listTasksValidation, validateRequest, getTasks)
  .post(createTaskValidation, validateRequest, createTask);

router.get('/:id', taskIdValidation, validateRequest, getTaskById);

export default router;
