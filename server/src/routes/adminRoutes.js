import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getDashboardStats,
  getVendorStats,
  getSalesReport,
  approveVendor,
} from '../controllers/adminController.js';

const router = express.Router();

router.use(protect);
router.get('/dashboard', authorize('admin'), getDashboardStats);
router.get('/sales-report', authorize('admin'), getSalesReport);
router.get('/vendor/dashboard', authorize('vendor'), getVendorStats);
router.put('/vendors/:id/approve', authorize('admin'), approveVendor);

export default router;
