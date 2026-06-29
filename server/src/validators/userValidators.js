import { body } from 'express-validator';

export const updateProfileRules = [
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty').isLength({ max: 60 }),
  body('avatar').optional({ nullable: true }).isString(),
  body('theme').optional().isIn(['dark', 'light']).withMessage('Invalid theme'),
];

export const changePasswordRules = [
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters'),
  body('currentPassword').optional().isString(),
];
