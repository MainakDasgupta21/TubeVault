import { Router } from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { categoryRules } from '../validators/commonValidators.js';

const router = Router();
router.use(protect);

router.route('/').get(getCategories).post(categoryRules, validate, createCategory);
router.route('/:id').put(categoryRules, validate, updateCategory).delete(deleteCategory);

export default router;
