import express from 'express';
import {
  getOverview,
  getSubjectAnalytics,
  getTrends,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/overview', getOverview);
router.get('/subjects', getSubjectAnalytics);
router.get('/trends', getTrends);

export default router;
