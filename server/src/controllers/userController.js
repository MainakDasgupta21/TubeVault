import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import User from '../models/User.js';
import Video from '../models/Video.js';
import Category from '../models/Category.js';
import Collection from '../models/Collection.js';
import Revision from '../models/Revision.js';
import { clearAuthCookies } from '../utils/tokens.js';
import { buildExportPayload, videosToCSV } from '../utils/exportData.js';
import { scheduleForRevision } from '../utils/spacedRepetition.js';

// "HH:MM:SS" / "MM:SS" / "SS" -> total seconds.
const parseTimeToSeconds = (time) => {
  if (typeof time !== 'string') return 0;
  return time.split(':').reduce((acc, part) => acc * 60 + (parseInt(part, 10) || 0), 0);
};

// Ensure imported timestamps carry a precise `seconds` value.
const normalizeImportedTimestamps = (timestamps) =>
  (Array.isArray(timestamps) ? timestamps : [])
    .filter((t) => t && t.label && t.time)
    .map((t) => ({
      label: String(t.label),
      time: String(t.time),
      seconds: Number.isFinite(t.seconds) ? t.seconds : parseTimeToSeconds(t.time),
    }));

// PUT /api/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, avatar, theme } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (avatar !== undefined) updates.avatar = avatar;
  if (theme && ['dark', 'light'].includes(theme)) updates.theme = theme;

  const user = await User.findByIdAndUpdate(req.userId, { $set: updates }, { new: true });
  res.json({ success: true, user: user.toSafeJSON() });
});

// PUT /api/users/password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    throw ApiError.badRequest('New password must be at least 6 characters');
  }

  const user = await User.findById(req.userId).select('+password');
  // Users created via OAuth may have no password yet.
  if (user.password) {
    const ok = await user.comparePassword(currentPassword || '');
    if (!ok) throw ApiError.badRequest('Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated' });
});

// DELETE /api/users/account
export const deleteAccount = asyncHandler(async (req, res) => {
  await Promise.all([
    Video.deleteMany({ userId: req.userId }),
    Category.deleteMany({ userId: req.userId }),
    Collection.deleteMany({ userId: req.userId }),
    Revision.deleteMany({ userId: req.userId }),
  ]);
  await User.findByIdAndDelete(req.userId);
  clearAuthCookies(res);
  res.json({ success: true, message: 'Account deleted' });
});

// GET /api/users/export?format=json|csv
export const exportData = asyncHandler(async (req, res) => {
  const format = (req.query.format || 'json').toLowerCase();
  const [videos, categories, collections, revisions] = await Promise.all([
    Video.find({ userId: req.userId }).lean(),
    Category.find({ userId: req.userId }).lean(),
    Collection.find({ userId: req.userId }).lean(),
    Revision.find({ userId: req.userId }).lean(),
  ]);

  if (format === 'csv') {
    const csv = videosToCSV(videos);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="tubevault-videos.csv"');
    return res.send(csv);
  }

  const payload = buildExportPayload({
    user: req.user,
    videos,
    categories,
    collections,
    revisions,
  });
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="tubevault-export.json"');
  res.send(JSON.stringify(payload, null, 2));
});

// POST /api/users/import — restore videos/categories/collections from a JSON export
export const importData = asyncHandler(async (req, res) => {
  const { categories = [], collections = [], videos = [] } = req.body || {};
  if (!Array.isArray(videos)) throw ApiError.badRequest('Invalid import payload');

  // Map old category/collection names to newly created ids.
  const categoryIdMap = {};
  for (const cat of categories) {
    const existing = await Category.findOne({ userId: req.userId, name: cat.name });
    const doc =
      existing ||
      (await Category.create({
        name: cat.name,
        color: cat.color,
        icon: cat.icon,
        userId: req.userId,
      }));
    categoryIdMap[String(cat._id)] = doc._id;
    categoryIdMap[cat.name] = doc._id;
  }

  const collectionIdMap = {};
  for (const col of collections) {
    const existing = await Collection.findOne({ userId: req.userId, name: col.name });
    const doc =
      existing ||
      (await Collection.create({
        name: col.name,
        description: col.description,
        color: col.color,
        icon: col.icon,
        userId: req.userId,
      }));
    collectionIdMap[String(col._id)] = doc._id;
    collectionIdMap[col.name] = doc._id;
  }

  let imported = 0;
  let skipped = 0;
  for (const v of videos) {
    if (!v.youtubeId) {
      skipped += 1;
      continue;
    }
    const exists = await Video.findOne({ userId: req.userId, youtubeId: v.youtubeId });
    if (exists) {
      skipped += 1;
      continue;
    }
    const video = await Video.create({
      youtubeId: v.youtubeId,
      url: v.url || `https://www.youtube.com/watch?v=${v.youtubeId}`,
      title: v.title || 'Untitled',
      thumbnail: v.thumbnail || '',
      channel: v.channel || '',
      duration: v.duration || '',
      description: v.description || '',
      publishedAt: v.publishedAt || null,
      category: categoryIdMap[String(v.category)] || null,
      collection: collectionIdMap[String(v.collection)] || null,
      tags: Array.isArray(v.tags) ? v.tags : [],
      notes: v.notes || '',
      timestamps: normalizeImportedTimestamps(v.timestamps),
      watchStatus: v.watchStatus || 'not_started',
      favorite: Boolean(v.favorite),
      revisionCount: v.revisionCount || 0,
      difficulty: v.difficulty || 'medium',
      userId: req.userId,
    });
    await Revision.create({
      videoId: video._id,
      userId: req.userId,
      revisionNumber: 1,
      scheduledDate: scheduleForRevision(1),
    });
    imported += 1;
  }

  res.json({ success: true, imported, skipped });
});
