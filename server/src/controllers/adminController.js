import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Category from '../models/Category.js';

export const getDashboardStats = async (_req, res) => {
  const [totalUsers, totalProducts, totalOrders, totalCategories] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Order.countDocuments(),
    Category.countDocuments(),
  ]);

  const revenueData = await Order.aggregate([
    { $match: { isPaid: true } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 12 },
  ]);

  const totalRevenue = await Order.aggregate([
    { $match: { isPaid: true } },
    { $group: { _id: null, total: { $sum: '$totalPrice' } } },
  ]);

  const recentOrders = await Order.find()
    .populate('user', 'name email')
    .sort('-createdAt')
    .limit(10);

  const topProducts = await Product.find()
    .sort('-sold')
    .limit(5)
    .select('name sold price images');

  const ordersByStatus = await Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      totalProducts,
      totalOrders,
      totalCategories,
      totalRevenue: totalRevenue[0]?.total || 0,
      revenueData,
      recentOrders,
      topProducts,
      ordersByStatus,
    },
  });
};

export const getVendorStats = async (req, res) => {
  const vendorId = req.user._id;

  const products = await Product.find({ vendor: vendorId });
  const productIds = products.map((p) => p._id);

  const orders = await Order.find({ 'items.product': { $in: productIds } });
  const totalRevenue = orders
    .filter((o) => o.isPaid)
    .reduce((sum, o) => {
      const vendorItems = o.items.filter((i) => i.vendor?.toString() === vendorId.toString());
      return sum + vendorItems.reduce((s, i) => s + i.price * i.quantity, 0);
    }, 0);

  const lowStock = products.filter((p) => p.stock < 10);

  res.status(200).json({
    success: true,
    stats: {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalRevenue,
      lowStock,
      recentOrders: orders.slice(0, 10),
    },
  });
};

export const getSalesReport = async (req, res) => {
  const { startDate, endDate } = req.query;
  const match = { isPaid: true };
  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = new Date(startDate);
    if (endDate) match.createdAt.$lte = new Date(endDate);
  }

  const report = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
        avgOrderValue: { $avg: '$totalPrice' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({ success: true, report });
};

export const approveVendor = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role !== 'vendor') {
    return res.status(404).json({ success: false, message: 'Vendor not found' });
  }
  user.vendorProfile.isApproved = true;
  await user.save();
  res.status(200).json({ success: true, user });
};
