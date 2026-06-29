import { body } from 'express-validator';

export const createVideoRules = [
  body('url').trim().notEmpty().withMessage('A YouTube URL is required'),
  body('difficulty').optional().isIn(['easy', 'medium', 'hard']),
  body('tags').optional().isArray(),
];

export const updateVideoRules = [
  body('watchStatus')
    .optional()
    .isIn(['not_started', 'watching', 'completed', 'need_revision']),
  body('difficulty').optional().isIn(['easy', 'medium', 'hard']),
  body('tags').optional().isArray(),
  body('timestamps').optional().isArray(),
  body('favorite').optional().isBoolean(),
];
