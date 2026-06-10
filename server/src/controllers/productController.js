import Product from '../models/Product.js';
import Review from '../models/Review.js';
import APIFeatures from '../utils/apiFeatures.js';
import { slugify } from '../utils/slugify.js';

export const getManageProducts = async (req, res) => {
  const filter = {};
  if (req.user.role === 'vendor') {
    filter.vendor = req.user._id;
  }

  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort('-createdAt');

  res.status(200).json({ success: true, products });
};

export const getProducts = async (req, res) => {
  const features = new APIFeatures(Product.find({ isActive: true }).populate('category', 'name slug'), req.query);
  features.filter().search().sort().limitFields().paginate();

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;

  const countQuery = Product.find({ isActive: true });
  if (req.query.category) countQuery.find({ category: req.query.category });
  if (req.query.keyword) countQuery.find({ $text: { $search: req.query.keyword } });

  const total = await countQuery.countDocuments();
  const products = await features.query;

  res.status(200).json({
    success: true,
    count: products.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    products,
  });
};

export const getProduct = async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('category', 'name slug')
    .populate('vendor', 'name vendorProfile.storeName')
    .populate('reviews.user', 'name avatar');

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  res.status(200).json({ success: true, product });
};

export const getFeaturedProducts = async (_req, res) => {
  const products = await Product.find({ isActive: true, isFeatured: true }).limit(8).populate('category', 'name slug');
  res.status(200).json({ success: true, products });
};

export const getBestSellers = async (_req, res) => {
  const products = await Product.find({ isActive: true, isBestSeller: true }).limit(8).populate('category', 'name slug');
  res.status(200).json({ success: true, products });
};

export const getNewArrivals = async (_req, res) => {
  const products = await Product.find({ isActive: true, isNewArrival: true }).limit(8).populate('category', 'name slug');
  res.status(200).json({ success: true, products });
};

export const getRelatedProducts = async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const products = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  }).limit(6);

  res.status(200).json({ success: true, products });
};

export const createProduct = async (req, res) => {
  req.body.slug = slugify(req.body.name);
  if (req.user.role === 'vendor') {
    req.body.vendor = req.user._id;
  }
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, product });
};

export const updateProduct = async (req, res) => {
  let product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  if (req.user.role === 'vendor' && product.vendor?.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  if (req.body.name) req.body.slug = slugify(req.body.name);
  product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.status(200).json({ success: true, product });
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  if (req.user.role === 'vendor' && product.vendor?.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  await product.deleteOne();
  res.status(200).json({ success: true, message: 'Product deleted' });
};

export const createReview = async (req, res) => {
  const { rating, comment, images } = req.body;
  const product = await Product.findOne({ slug: req.params.slug });

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const alreadyReviewed = product.reviews.find((r) => r.user.toString() === req.user._id.toString());
  if (alreadyReviewed) {
    return res.status(400).json({ success: false, message: 'Product already reviewed' });
  }

  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment,
    images: images || [],
  };

  product.reviews.push(review);
  product.numReviews = product.reviews.length;
  product.ratings = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;
  await product.save();

  await Review.findOneAndUpdate(
    { user: req.user._id, product: product._id },
    { ...review, product: product._id },
    { upsert: true, new: true }
  );

  res.status(201).json({ success: true, message: 'Review added' });
};
