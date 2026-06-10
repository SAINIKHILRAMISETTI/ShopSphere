import Category from '../models/Category.js';
import { slugify } from '../utils/slugify.js';

export const getCategories = async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort('order').populate('parent', 'name slug');
  res.status(200).json({ success: true, categories });
};

export const getCategory = async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }
  res.status(200).json({ success: true, category });
};

export const createCategory = async (req, res) => {
  req.body.slug = slugify(req.body.name);
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, category });
};

export const updateCategory = async (req, res) => {
  if (req.body.name) req.body.slug = slugify(req.body.name);
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }
  res.status(200).json({ success: true, category });
};

export const deleteCategory = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }
  await category.deleteOne();
  res.status(200).json({ success: true, message: 'Category deleted' });
};
