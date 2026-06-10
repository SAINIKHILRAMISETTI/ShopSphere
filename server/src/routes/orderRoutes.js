import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
  markOrderPaid,
} from '../controllers/orderController.js';

const router = express.Router();

router.use(protect);
router.post('/', createOrder);
router.get('/my', getMyOrders);
router.get('/all', authorize('admin', 'vendor'), getAllOrders);
router.get('/:id', getOrder);
router.put('/:id/status', authorize('admin', 'vendor'), updateOrderStatus);
router.put('/:id/pay', markOrderPaid);

export default router;
