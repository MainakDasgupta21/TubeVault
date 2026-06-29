import asyncHandler from '../utils/asyncHandler.js';
import Video from '../models/Video.js';
import Revision from '../models/Revision.js';
import { startOfDay, endOfDay } from '../utils/spacedRepetition.js';

// GET /api/analytics/overview
export const getOverview = asyncHandler(async (req, res) => {
  const userId = req.userId;
  const [total, completed, watching, notStarted, needRevision, favorites, todayRevisions] =
    await Promise.all([
      Video.countDocuments({ userId }),
      Video.countDocuments({ userId, watchStatus: 'completed' }),
      Video.countDocuments({ userId, watchStatus: 'watching' }),
      Video.countDocuments({ userId, watchStatus: 'not_started' }),
      Video.countDocuments({ userId, watchStatus: 'need_revision' }),
      Video.countDocuments({ userId, favorite: true }),
      Revision.countDocuments({
        userId,
        completed: false,
        scheduledDate: { $lte: endOfDay() },
      }),
    ]);

  res.json({
    success: true,
    overview: {
      total,
      completed,
      watching,
      notStarted,
      needRevision,
      favorites,
      pending: notStarted + watching,
      todayRevisions,
    },
  });
});

// GET /api/analytics/by-category
export const getByCategory = asyncHandler(async (req, res) => {
  const data = await Video.aggregate([
    { $match: { userId: req.userId } },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category',
      },
    },
    {
      $project: {
        _id: 0,
        categoryId: '$_id',
        name: { $ifNull: [{ $arrayElemAt: ['$category.name', 0] }, 'Uncategorized'] },
        color: { $ifNull: [{ $arrayElemAt: ['$category.color', 0] }, '#64748B'] },
        count: 1,
      },
    },
    { $sort: { count: -1 } },
  ]);

  res.json({ success: true, byCategory: data });
});

// GET /api/analytics/watch-progress — videos saved + completed per day (last 30 days)
export const getWatchProgress = asyncHandler(async (req, res) => {
  const since = startOfDay();
  since.setDate(since.getDate() - 29);

  const saved = await Video.aggregate([
    { $match: { userId: req.userId, createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const statusDistribution = await Video.aggregate([
    { $match: { userId: req.userId } },
    { $group: { _id: '$watchStatus', count: { $sum: 1 } } },
  ]);

  // Build a continuous 30-day series.
  const savedMap = Object.fromEntries(saved.map((d) => [d._id, d.count]));
  const series = [];
  for (let i = 0; i < 30; i += 1) {
    const d = new Date(since);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    series.push({ date: key, saved: savedMap[key] || 0 });
  }

  res.json({
    success: true,
    series,
    statusDistribution: statusDistribution.map((s) => ({ status: s._id, count: s.count })),
  });
});

// GET /api/analytics/revision-streak
export const getRevisionStreak = asyncHandler(async (req, res) => {
  const completed = await Revision.find({ userId: req.userId, completed: true })
    .select('completedDate')
    .sort({ completedDate: -1 })
    .lean();

  // Distinct days with at least one completed revision.
  const days = new Set(
    completed
      .filter((r) => r.completedDate)
      .map((r) => new Date(r.completedDate).toISOString().slice(0, 10))
  );

  // Walk back from today counting consecutive days.
  let streak = 0;
  const cursor = startOfDay();
  // Allow today OR yesterday to start the streak.
  if (!days.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Most revised videos.
  const mostRevised = await Video.find({ userId: req.userId, revisionCount: { $gt: 0 } })
    .select('title thumbnail channel revisionCount')
    .sort({ revisionCount: -1 })
    .limit(5)
    .lean();

  res.json({
    success: true,
    streak,
    totalRevisions: completed.length,
    activeDays: days.size,
    mostRevised,
  });
});
