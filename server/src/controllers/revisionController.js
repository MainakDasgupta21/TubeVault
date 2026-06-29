import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Revision from '../models/Revision.js';
import Video from '../models/Video.js';
import { endOfDay, scheduleForRevision } from '../utils/spacedRepetition.js';

// GET /api/revisions/today — due today or overdue, not completed
export const getToday = asyncHandler(async (req, res) => {
  const revisions = await Revision.find({
    userId: req.userId,
    completed: false,
    scheduledDate: { $lte: endOfDay() },
  })
    .sort({ scheduledDate: 1 })
    .populate({
      path: 'videoId',
      select: 'title thumbnail channel duration watchStatus favorite revisionCount difficulty tags',
    })
    .lean();

  // Filter out revisions whose video was deleted.
  const items = revisions.filter((r) => r.videoId);
  res.json({ success: true, revisions: items, count: items.length });
});

// GET /api/revisions/schedule — full upcoming schedule grouped by date
export const getSchedule = asyncHandler(async (req, res) => {
  const revisions = await Revision.find({ userId: req.userId, completed: false })
    .sort({ scheduledDate: 1 })
    .populate({
      path: 'videoId',
      select: 'title thumbnail channel duration watchStatus revisionCount',
    })
    .lean();

  const items = revisions.filter((r) => r.videoId);

  // Group by YYYY-MM-DD for the calendar view.
  const byDate = {};
  for (const r of items) {
    const key = new Date(r.scheduledDate).toISOString().slice(0, 10);
    (byDate[key] ||= []).push(r);
  }

  res.json({ success: true, schedule: byDate, revisions: items });
});

// POST /api/revisions/:videoId/complete
export const completeRevision = asyncHandler(async (req, res) => {
  const { videoId } = req.params;
  const video = await Video.findOne({ _id: videoId, userId: req.userId });
  if (!video) throw ApiError.notFound('Video not found');

  const pending = await Revision.findOne({
    videoId,
    userId: req.userId,
    completed: false,
  }).sort({ scheduledDate: 1 });

  if (!pending) throw ApiError.badRequest('No pending revision for this video');

  pending.completed = true;
  pending.completedDate = new Date();
  await pending.save();

  video.revisionCount += 1;
  // Once revised, clear the "need revision" flag if set.
  if (video.watchStatus === 'need_revision') video.watchStatus = 'completed';
  await video.save();

  const nextNumber = pending.revisionNumber + 1;
  const next = await Revision.create({
    videoId,
    userId: req.userId,
    revisionNumber: nextNumber,
    scheduledDate: scheduleForRevision(nextNumber),
  });

  res.json({
    success: true,
    completed: pending,
    nextRevision: next,
    revisionCount: video.revisionCount,
  });
});
