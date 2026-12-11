import express from 'express';
import { body, param, query } from 'express-validator';
import {
  createSession,
  deleteSession,
  getSessions,
  getUpcomingSessions,
  updateSession,
} from '../controllers/timetableController.js';
import { protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

const TIME_24H_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function buildSessionValidation(isUpdate = false) {
  const subjectChain = body('subjectId');
  const titleChain = body('title');
  const dateChain = body('date');
  const startChain = body('startTime');
  const endChain = body('endTime');

  return [
    (isUpdate ? subjectChain.optional() : subjectChain.notEmpty().withMessage('Subject is required'))
      .isMongoId()
      .withMessage('Invalid subject identifier'),
    (isUpdate ? titleChain.optional() : titleChain.notEmpty().withMessage('Session title is required'))
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage('Session title must be between 2 and 100 characters'),
    (isUpdate ? dateChain.optional() : dateChain.notEmpty().withMessage('Study date is required'))
      .isISO8601()
      .withMessage('Study date must be a valid date'),
    (isUpdate ? startChain.optional() : startChain.notEmpty().withMessage('Start time is required'))
      .trim()
      .matches(TIME_24H_REGEX)
      .withMessage('Start time must be in HH:mm format'),
    (isUpdate ? endChain.optional() : endChain.notEmpty().withMessage('End time is required'))
      .trim()
      .matches(TIME_24H_REGEX)
      .withMessage('End time must be in HH:mm format'),
    body('notes')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Notes cannot exceed 500 characters'),
  ];
}

const listValidation = [
  query('startDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid startDate'),
  query('endDate').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid endDate'),
  query('subjectId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid subjectId'),
];

const sessionIdValidation = [
  param('id').isMongoId().withMessage('Invalid session identifier'),
];

router.get('/upcoming', getUpcomingSessions);

router
  .route('/')
  .get(listValidation, validateRequest, getSessions)
  .post(buildSessionValidation(false), validateRequest, createSession);

router
  .route('/:id')
  .put(sessionIdValidation, buildSessionValidation(true), validateRequest, updateSession)
  .delete(sessionIdValidation, validateRequest, deleteSession);

export default router;
