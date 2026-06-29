import { Router } from 'express';
import {
  getVideos,
  createVideo,
  getVideo,
  updateVideo,
  deleteVideo,
  toggleFavorite,
  updateStatus,
  reviseVideo,
} from '../controllers/videoController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createVideoRules, updateVideoRules } from '../validators/videoValidators.js';

const router = Router();
router.use(protect);

router.route('/').get(getVideos).post(createVideoRules, validate, createVideo);
router
  .route('/:id')
  .get(getVideo)
  .put(updateVideoRules, validate, updateVideo)
  .delete(deleteVideo);
router.patch('/:id/favorite', toggleFavorite);
router.patch('/:id/status', updateStatus);
router.patch('/:id/revise', reviseVideo);

export default router;
