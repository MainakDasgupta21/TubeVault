import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { fetchVideoMetadata } from '../services/youtubeService.js';

// POST /api/youtube/fetch — preview metadata for a pasted URL
export const fetchMetadata = asyncHandler(async (req, res) => {
  const { url } = req.body;
  if (!url) throw ApiError.badRequest('A YouTube URL is required');
  const metadata = await fetchVideoMetadata(url);
  res.json({ success: true, metadata });
});
