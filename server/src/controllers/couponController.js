import Coupon from '../models/Coupon.js';

export const validateCoupon = async (req, res) => {
  const coupon = await Coupon.findOne({
    code: req.body.code.toUpperCase(),
    isActive: true,
    validUntil: { $gt: Date.now() },
  });

  if (!coupon) {
    return res.status(400).json({ success: false, message: 'Invalid or expired coupon' });
  }

  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
  }

  if (req.body.orderAmount && req.body.orderAmount < coupon.minOrderAmount) {
    return res.status(400).json({
      success: false,
      message: `Minimum order amount is ₹${coupon.minOrderAmount}`,
    });
  }

  res.status(200).json({ success: true, coupon });
};

export const getCoupons = async (_req, res) => {
  const coupons = await Coupon.find().sort('-createdAt');
  res.status(200).json({ success: true, coupons });
};

export const createCoupon = async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json({ success: true, coupon });
};

export const updateCoupon = async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Coupon not found' });
  }
  res.status(200).json({ success: true, coupon });
};

export const deleteCoupon = async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) {
    return res.status(404).json({ success: false, message: 'Coupon not found' });
  }
  await coupon.deleteOne();
  res.status(200).json({ success: true, message: 'Coupon deleted' });
};
