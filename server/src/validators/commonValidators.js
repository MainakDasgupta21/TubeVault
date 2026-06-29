import { body } from 'express-validator';

export const categoryRules = [
  body('name').trim().notEmpty().withMessage('Category name is required').isLength({ max: 40 }),
  body('color').optional().isString(),
  body('icon').optional().isString(),
];

export const collectionRules = [
  body('name').trim().notEmpty().withMessage('Collection name is required').isLength({ max: 60 }),
  body('description').optional().isString(),
  body('color').optional().isString(),
  body('icon').optional().isString(),
];
