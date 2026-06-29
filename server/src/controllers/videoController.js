import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Video from '../models/Video.js';
import Revision from '../models/Revision.js';
import { fetchVideoMetadata } from '../services/youtubeService.js';
import { scheduleForRevision } from '../utils/spacedRepetition.js';

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  most_revised: { revisionCount: -1 },
  az: { title: 1 },
};

// Trim, drop empties, and de-duplicate a tag array.
const sanitizeTags = (tags) => {
  if (!Array.isArray(tags)) return undefined;
  return [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))];
};

// Convert "HH:MM:SS" / "MM:SS" / "SS" to total seconds.
const parseTimeToSeconds = (time) => {
  if (typeof time !== 'string') return 0;
  const parts = time.split(':').map((p) => parseInt(p, 10) || 0);
  return parts.reduce((acc, part) => acc * 60 + part, 0);
};

// Ensure every timestamp has a label, time string, and precise `seconds`.
const normalizeTimestamps = (timestamps) => {
  if (!Array.isArray(timestamps)) return undefined;
  return timestamps
    .filter((t) => t && t.label && t.time)
    .map((t) => ({
      label: String(t.label).trim(),
      time: String(t.time).trim(),
      seconds: Number.isFinite(t.seconds) ? t.seconds : parseTimeToSeconds(t.time),
    }));
};

// GET /api/videos  — list with filters, search, pagination
export const getVideos = asyncHandler(async (req, res) => {
  const {
    category,
    status,
    difficulty,
    collection,
    favorite,
    search,
    tag,
    sort = 'newest',
    page = 1,
    limit = 20,
  } = req.query;

  const filter = { userId: req.userId };
  if (category) filter.category = category;
  if (status) filter.watchStatus = status;
  if (difficulty) filter.difficulty = difficulty;
  if (collection) filter.collection = collection;
  if (favorite === 'true') filter.favorite = true;
  if (tag) filter.tags = tag;

  const sortSpec = SORT_MAP[sort] || SORT_MAP.newest;

  if (search && search.trim()) {
    // MongoDB full-text search across the indexed fields (title, channel, tags, notes).
    filter.$text = { $search: search.trim() };
  }

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 9999);
  const skip = (pageNum - 1) * limitNum;

  const query = Video.find(filter)
    .populate('category', 'name color icon')
    .populate('collection', 'name color icon')
    .sort(sortSpec)
    .skip(skip)
    .limit(limitNum);

  const [videos, total] = await Promise.all([query.lean(), Video.countDocuments(filter)]);
  const totalPages = Math.ceil(total / limitNum) || 1;

  res.json({
    success: true,
    videos,
    totalCount: total,
    totalPages,
    currentPage: pageNum,
    // Kept for backward compatibility with existing client code.
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: totalPages,
      hasMore: skip + videos.length < total,
    },
  });
});

// POST /api/videos — save a new video (fetches metadata if not provided)
export const createVideo = asyncHandler(async (req, res) => {
  const { url, category, difficulty, collection, tags, notes } = req.body;
  if (!url) throw ApiError.badRequest('A YouTube URL is required');

  const meta = await fetchVideoMetadata(url);

  const exists = await Video.findOne({ userId: req.userId, youtubeId: meta.youtubeId });
  if (exists) {
    throw new ApiError(409, 'This video is already in your library', {
      existingVideoId: exists._id,
    });
  }

  const video = await Video.create({
    ...meta,
    category: category || null,
    collection: collection || null,
    difficulty: difficulty || 'medium',
    tags: sanitizeTags(tags) || [],
    notes: notes ? String(notes).trim() : '',
    userId: req.userId,
  });

  // Schedule the first revision (today + 1 day).
  await Revision.create({
    videoId: video._id,
    userId: req.userId,
    revisionNumber: 1,
    scheduledDate: scheduleForRevision(1),
  });

  const populated = await video.populate([
    { path: 'category', select: 'name color icon' },
    { path: 'collection', select: 'name color icon' },
  ]);

  res.status(201).json({ success: true, video: populated });
});

const findOwned = async (id, userId) => {
  const video = await Video.findOne({ _id: id, userId });
  if (!video) throw ApiError.notFound('Video not found');
  return video;
};

// GET /api/videos/:id
export const getVideo = asyncHandler(async (req, res) => {
  const video = await Video.findOne({ _id: req.params.id, userId: req.userId })
    .populate('category', 'name color icon')
    .populate('collection', 'name color icon')
    .lean();
  if (!video) throw ApiError.notFound('Video not found');

  // Attach related videos sharing at least one tag.
  let related = [];
  if (video.tags?.length) {
    related = await Video.find({
      userId: req.userId,
      _id: { $ne: video._id },
      tags: { $in: video.tags },
    })
      .select('title thumbnail channel duration watchStatus favorite')
      .limit(6)
      .lean();
  }

  res.json({ success: true, video, related });
});

// PUT /api/videos/:id
export const updateVideo = asyncHandler(async (req, res) => {
  const allowed = [
    'title',
    'notes',
    'tags',
    'timestamps',
    'watchStatus',
    'favorite',
    'difficulty',
    'category',
    'collection',
  ];
  const updates = {};
  for (const key of allowed) {
    if (key in req.body) updates[key] = req.body[key];
  }
  if (updates.category === '') updates.category = null;
  if (updates.collection === '') updates.collection = null;
  if ('tags' in updates) updates.tags = sanitizeTags(updates.tags) || [];
  if ('timestamps' in updates) updates.timestamps = normalizeTimestamps(updates.timestamps) || [];
  if ('notes' in updates && typeof updates.notes === 'string') updates.notes = updates.notes.trim();

  const video = await Video.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { $set: updates },
    { new: true, runValidators: true }
  )
    .populate('category', 'name color icon')
    .populate('collection', 'name color icon');

  if (!video) throw ApiError.notFound('Video not found');
  res.json({ success: true, video });
});

// DELETE /api/videos/:id
export const deleteVideo = asyncHandler(async (req, res) => {
  const video = await findOwned(req.params.id, req.userId);
  await video.deleteOne();
  await Revision.deleteMany({ videoId: video._id, userId: req.userId });
  res.json({ success: true, message: 'Video deleted' });
});

// PATCH /api/videos/:id/favorite
export const toggleFavorite = asyncHandler(async (req, res) => {
  const video = await findOwned(req.params.id, req.userId);
  video.favorite = !video.favorite;
  await video.save();
  res.json({ success: true, favorite: video.favorite, video });
});

// PATCH /api/videos/:id/status
export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const valid = ['not_started', 'watching', 'completed', 'need_revision'];
  if (!valid.includes(status)) throw ApiError.badRequest('Invalid watch status');

  const video = await findOwned(req.params.id, req.userId);
  video.watchStatus = status;
  await video.save();
  res.json({ success: true, watchStatus: video.watchStatus, video });
});

// PATCH /api/videos/:id/revise — increment revision count and schedule next
export const reviseVideo = asyncHandler(async (req, res) => {
  const video = await findOwned(req.params.id, req.userId);
  video.revisionCount += 1;
  await video.save();

  // Mark the earliest pending revision complete and schedule the next.
  const pending = await Revision.findOne({
    videoId: video._id,
    userId: req.userId,
    completed: false,
  }).sort({ scheduledDate: 1 });

  if (pending) {
    pending.completed = true;
    pending.completedDate = new Date();
    await pending.save();
  }

  const nextNumber = video.revisionCount + 1;
  const next = await Revision.create({
    videoId: video._id,
    userId: req.userId,
    revisionNumber: nextNumber,
    scheduledDate: scheduleForRevision(nextNumber),
  });

  res.json({ success: true, revisionCount: video.revisionCount, nextRevision: next });
});
