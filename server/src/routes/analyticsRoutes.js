import { Router } from 'express';
import {
  getOverview,
  getByCategory,
  getWatchProgress,
  getRevisionStreak,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/overview', getOverview);
router.get('/by-category', getByCategory);
router.get('/watch-progress', getWatchProgress);
router.get('/revision-streak', getRevisionStreak);

export default router;
