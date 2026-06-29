import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Video from '../models/Video.js';
import Category from '../models/Category.js';
import {
  summarizeVideo,
  generateNotes,
  generateTags,
  categorizeVideo,
} from '../services/geminiService.js';

const loadVideo = async (videoId, userId) => {
  if (!videoId) throw ApiError.badRequest('videoId is required');
  const video = await Video.findOne({ _id: videoId, userId }).lean();
  if (!video) throw ApiError.notFound('Video not found');
  return video;
};

// POST /api/ai/summarize
export const summarize = asyncHandler(async (req, res) => {
  const video = await loadVideo(req.body.videoId, req.userId);
  const result = await summarizeVideo(video);
  res.json({ success: true, ...result });
});

// POST /api/ai/generate-notes
export const notes = asyncHandler(async (req, res) => {
  const video = await loadVideo(req.body.videoId, req.userId);
  const result = await generateNotes(video);
  res.json({ success: true, ...result });
});

// POST /api/ai/generate-tags
export const tags = asyncHandler(async (req, res) => {
  const video = await loadVideo(req.body.videoId, req.userId);
  const result = await generateTags(video);
  res.json({ success: true, ...result });
});

// POST /api/ai/categorize
export const categorize = asyncHandler(async (req, res) => {
  const video = await loadVideo(req.body.videoId, req.userId);
  const categories = await Category.find({ userId: req.userId }).select('name').lean();
  const result = await categorizeVideo(
    video,
    categories.map((c) => c.name)
  );

  // Try to match the suggestion to an existing category id.
  const match = categories.find(
    (c) => c.name.toLowerCase() === result.category.toLowerCase()
  );
  res.json({ success: true, category: result.category, categoryId: match?._id || null });
});
