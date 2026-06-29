import { Router } from 'express';
import {
  getToday,
  getSchedule,
  completeRevision,
} from '../controllers/revisionController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/today', getToday);
router.get('/schedule', getSchedule);
router.post('/:videoId/complete', completeRevision);

export default router;
