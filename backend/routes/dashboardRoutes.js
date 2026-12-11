import express from 'express';
import {
  getDashboardNotifications,
  getDashboardSummary,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getDashboardSummary);
router.get('/notifications', getDashboardNotifications);

export default router;
