import { Router } from 'express';
import passport from '../config/passport.js';
import { isGoogleConfigured } from '../config/passport.js';
import {
  register,
  login,
  logout,
  refreshToken,
  me,
  googleCallback,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { registerRules, loginRules } from '../validators/authValidators.js';

const router = Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/logout', logout);
router.post('/refresh-token', refreshToken);
router.get('/me', protect, me);

// ---- Google OAuth ----
router.get('/google', (req, res, next) => {
  if (!isGoogleConfigured()) {
    return res.status(503).json({ success: false, message: 'Google OAuth is not configured' });
  }
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })(req, res, next);
});

router.get(
  '/google/callback',
  (req, res, next) => {
    if (!isGoogleConfigured()) {
      return res.status(503).json({ success: false, message: 'Google OAuth is not configured' });
    }
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    passport.authenticate('google', {
      session: false,
      failureRedirect: `${clientUrl}/auth/login?error=oauth_failed`,
    })(req, res, next);
  },
  googleCallback
);

export default router;
