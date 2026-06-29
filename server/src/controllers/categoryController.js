import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import Category from '../models/Category.js';
import Video from '../models/Video.js';

// GET /api/categories — with video counts
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ userId: req.userId }).sort({ name: 1 }).lean();

  const counts = await Video.aggregate([
    { $match: { userId: req.userId, category: { $ne: null } } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

  res.json({
    success: true,
    categories: categories.map((c) => ({ ...c, videoCount: countMap[String(c._id)] || 0 })),
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, color, icon } = req.body;
  const category = await Category.create({ name, color, icon, userId: req.userId });
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { name, color, icon } = req.body;
  const category = await Category.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { $set: { ...(name && { name }), ...(color && { color }), ...(icon && { icon }) } },
    { new: true, runValidators: true }
  );
  if (!category) throw ApiError.notFound('Category not found');
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOneAndDelete({ _id: req.params.id, userId: req.userId });
  if (!category) throw ApiError.notFound('Category not found');
  // Unassign from videos rather than deleting them.
  await Video.updateMany(
    { userId: req.userId, category: category._id },
    { $set: { category: null } }
  );
  res.json({ success: true, message: 'Category deleted' });
});
