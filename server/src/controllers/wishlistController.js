import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select: 'name price images slug ratings comparePrice stock',
  });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
    wishlist = await Wishlist.findById(wishlist._id).populate({
      path: 'products',
      select: 'name price images slug ratings comparePrice stock',
    });
  }
  return wishlist;
};

export const getWishlist = async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  res.status(200).json({ success: true, wishlist });
};

export const addToWishlist = async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const wishlist = await getOrCreateWishlist(req.user._id);
  if (!wishlist.products.some((p) => p._id.toString() === req.params.productId)) {
    wishlist.products.push(req.params.productId);
    await wishlist.save();
  }

  const updated = await getOrCreateWishlist(req.user._id);
  res.status(200).json({ success: true, wishlist: updated });
};

export const removeFromWishlist = async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = wishlist.products.filter((p) => p._id.toString() !== req.params.productId);
  await wishlist.save();
  const updated = await getOrCreateWishlist(req.user._id);
  res.status(200).json({ success: true, wishlist: updated });
};
