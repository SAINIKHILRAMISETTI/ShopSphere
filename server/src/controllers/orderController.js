import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Notification from '../models/Notification.js';

const calculatePrices = (items, coupon = null) => {
  const itemsPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxPrice = Math.round(itemsPrice * 0.18 * 100) / 100;
  const shippingPrice = itemsPrice > 500 ? 0 : 49;
  let discountPrice = 0;

  if (coupon) {
    if (coupon.discountType === 'percentage') {
      discountPrice = (itemsPrice * coupon.discountValue) / 100;
      if (coupon.maxDiscount > 0) discountPrice = Math.min(discountPrice, coupon.maxDiscount);
    } else {
      discountPrice = coupon.discountValue;
    }
  }

  const totalPrice = itemsPrice + taxPrice + shippingPrice - discountPrice;
  return { itemsPrice, taxPrice, shippingPrice, discountPrice, totalPrice };
};

export const createOrder = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.filter((i) => !i.savedForLater).length === 0) {
    return res.status(400).json({ success: false, message: 'Cart is empty' });
  }

  const activeItems = cart.items.filter((i) => !i.savedForLater);
  const orderItems = activeItems.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images[0],
    price: item.product.price,
    quantity: item.quantity,
    variant: item.variant,
    vendor: item.product.vendor,
  }));

  let coupon = null;
  if (req.body.couponCode) {
    coupon = await Coupon.findOne({
      code: req.body.couponCode.toUpperCase(),
      isActive: true,
      validUntil: { $gt: Date.now() },
    });
    if (!coupon || (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit)) {
      return res.status(400).json({ success: false, message: 'Invalid or expired coupon' });
    }
  }

  const prices = calculatePrices(orderItems, coupon);

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress: req.body.shippingAddress,
    paymentMethod: req.body.paymentMethod,
    coupon: coupon?._id,
    ...prices,
  });

  for (const item of activeItems) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity, sold: item.quantity },
    });
  }

  if (coupon) {
    coupon.usedCount += 1;
    await coupon.save();
  }

  cart.items = cart.items.filter((i) => i.savedForLater);
  await cart.save();

  await Notification.create({
    user: req.user._id,
    type: 'order',
    title: 'Order Placed',
    message: `Your order ${order.orderNumber} has been placed successfully.`,
    link: `/orders/${order._id}`,
  });

  res.status(201).json({ success: true, order });
};

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
  res.status(200).json({ success: true, orders });
};

export const getOrder = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('items.product', 'name images slug');
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  if (order.user.toString() !== req.user._id.toString() && req.user.role === 'user') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  res.status(200).json({ success: true, order });
};

export const getAllOrders = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.user.role === 'vendor') {
    filter['items.vendor'] = req.user._id;
  }

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  res.status(200).json({ success: true, orders, total, totalPages: Math.ceil(total / limit) });
};

export const updateOrderStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  order.status = req.body.status;
  if (req.body.trackingNumber) order.trackingNumber = req.body.trackingNumber;

  order.trackingHistory.push({
    status: req.body.status,
    message: req.body.message || `Order status updated to ${req.body.status}`,
  });

  if (req.body.status === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
  }

  await order.save();

  await Notification.create({
    user: order.user,
    type: 'order',
    title: 'Order Update',
    message: `Your order ${order.orderNumber} is now ${req.body.status}.`,
    link: `/orders/${order._id}`,
  });

  res.status(200).json({ success: true, order });
};

export const markOrderPaid = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  order.isPaid = true;
  order.paidAt = Date.now();
  order.paymentResult = req.body.paymentResult;
  order.status = 'confirmed';
  await order.save();

  res.status(200).json({ success: true, order });
};
