import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { summarize, notes, tags, categorize } from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

// Protect the free-tier Gemini quota with a light rate limit.
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many AI requests, please slow down.' },
});
router.use(aiLimiter);

router.post('/summarize', summarize);
router.post('/generate-notes', notes);
router.post('/generate-tags', tags);
router.post('/categorize', categorize);

export default router;
