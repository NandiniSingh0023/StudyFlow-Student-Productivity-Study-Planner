import express from 'express';
import { body, param } from 'express-validator';
import {
  createSubject,
  deleteSubject,
  getSubjects,
  updateSubject,
} from '../controllers/subjectController.js';
import { protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/;

function buildSubjectValidation(isUpdate = false) {
  const nameChain = body('name');

  return [
    (isUpdate ? nameChain.optional() : nameChain.notEmpty().withMessage('Subject name is required'))
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage('Subject name must be between 2 and 50 characters'),
    body('color')
      .optional()
      .trim()
      .matches(HEX_COLOR_REGEX)
      .withMessage('Color must be a valid hex code (e.g., #2563EB)'),
    body('description')
      .optional()
      .trim()
      .isLength({ max: 250 })
      .withMessage('Description cannot exceed 250 characters'),
  ];
}

const subjectIdValidation = [
  param('id').isMongoId().withMessage('Invalid subject identifier'),
];

router
  .route('/')
  .get(getSubjects)
  .post(buildSubjectValidation(false), validateRequest, createSubject);

router
  .route('/:id')
  .put(subjectIdValidation, buildSubjectValidation(true), validateRequest, updateSubject)
  .delete(subjectIdValidation, validateRequest, deleteSubject);

export default router;
