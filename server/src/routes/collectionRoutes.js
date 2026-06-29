import { Router } from 'express';
import {
  getCollections,
  createCollection,
  updateCollection,
  deleteCollection,
  getCollectionVideos,
} from '../controllers/collectionController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { collectionRules } from '../validators/commonValidators.js';

const router = Router();
router.use(protect);

router.route('/').get(getCollections).post(collectionRules, validate, createCollection);
router.route('/:id').put(collectionRules, validate, updateCollection).delete(deleteCollection);
router.get('/:id/videos', getCollectionVideos);

export default router;
