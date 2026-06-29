import { Router } from 'express';
import { fetchMetadata } from '../controllers/youtubeController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.post('/fetch', protect, fetchMetadata);

export default router;
