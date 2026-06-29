import { Router } from 'express';
import {
  updateProfile,
  changePassword,
  deleteAccount,
  exportData,
  importData,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileRules, changePasswordRules } from '../validators/userValidators.js';

const router = Router();
router.use(protect);

router.put('/profile', updateProfileRules, validate, updateProfile);
router.put('/password', changePasswordRules, validate, changePassword);
router.delete('/account', deleteAccount);
router.get('/export', exportData);
router.post('/import', importData);

export default router;
