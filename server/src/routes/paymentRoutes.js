import express from 'express';
import { protect } from '../middleware/auth.js';
import {
  createStripePayment,
  createRazorpayOrder,
  verifyRazorpayPayment,
} from '../controllers/paymentController.js';

const router = express.Router();

router.use(protect);
router.post('/stripe/:orderId', createStripePayment);
router.post('/razorpay/:orderId', createRazorpayOrder);
router.post('/razorpay/verify', verifyRazorpayPayment);

export default router;
