import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name price images stock slug comparePrice',
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id).populate({
      path: 'items.product',
      select: 'name price images stock slug comparePrice',
    });
  }
  return cart;
};

export const getCart = async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.status(200).json({ success: true, cart });
};

export const addToCart = async (req, res) => {
  const { productId, quantity = 1, variant } = req.body;
  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const cart = await getOrCreateCart(req.user._id);
  const existingIndex = cart.items.findIndex(
    (item) =>
      item.product._id.toString() === productId &&
      JSON.stringify(item.variant) === JSON.stringify(variant || {})
  );

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity += quantity;
  } else {
    cart.items.push({ product: productId, quantity, variant: variant || {} });
  }

  await cart.save();
  const updatedCart = await getOrCreateCart(req.user._id);
  res.status(200).json({ success: true, cart: updatedCart });
};

export const updateCartItem = async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Cart item not found' });
  }

  if (req.body.quantity !== undefined) item.quantity = req.body.quantity;
  if (req.body.savedForLater !== undefined) item.savedForLater = req.body.savedForLater;

  await cart.save();
  const updatedCart = await getOrCreateCart(req.user._id);
  res.status(200).json({ success: true, cart: updatedCart });
};

export const removeFromCart = async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((item) => item._id.toString() !== req.params.itemId);
  await cart.save();
  const updatedCart = await getOrCreateCart(req.user._id);
  res.status(200).json({ success: true, cart: updatedCart });
};

export const clearCart = async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  res.status(200).json({ success: true, message: 'Cart cleared' });
};
