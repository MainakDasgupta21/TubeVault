import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Collection from '../models/Collection.js';
import Video from '../models/Video.js';

// GET /api/collections — with video counts
export const getCollections = asyncHandler(async (req, res) => {
  const collections = await Collection.find({ userId: req.userId }).sort({ createdAt: -1 }).lean();

  const counts = await Video.aggregate([
    { $match: { userId: req.userId, collection: { $ne: null } } },
    { $group: { _id: '$collection', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

  res.json({
    success: true,
    collections: collections.map((c) => ({ ...c, videoCount: countMap[String(c._id)] || 0 })),
  });
});

export const createCollection = asyncHandler(async (req, res) => {
  const { name, description, color, icon } = req.body;
  const collection = await Collection.create({
    name,
    description,
    color,
    icon,
    userId: req.userId,
  });
  res.status(201).json({ success: true, collection });
});

export const updateCollection = asyncHandler(async (req, res) => {
  const { name, description, color, icon } = req.body;
  const collection = await Collection.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    {
      $set: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(color && { color }),
        ...(icon && { icon }),
      },
    },
    { new: true, runValidators: true }
  );
  if (!collection) throw ApiError.notFound('Collection not found');
  res.json({ success: true, collection });
});

export const deleteCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!collection) throw ApiError.notFound('Collection not found');
  await Video.updateMany(
    { userId: req.userId, collection: collection._id },
    { $set: { collection: null } }
  );
  res.json({ success: true, message: 'Collection deleted' });
});

// GET /api/collections/:id/videos
export const getCollectionVideos = asyncHandler(async (req, res) => {
  const collection = await Collection.findOne({ _id: req.params.id, userId: req.userId }).lean();
  if (!collection) throw ApiError.notFound('Collection not found');

  const videos = await Video.find({ userId: req.userId, collection: collection._id })
    .populate('category', 'name color icon')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, collection, videos });
});
