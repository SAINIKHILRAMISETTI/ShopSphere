import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getProducts,
  getManageProducts,
  getProduct,
  getFeaturedProducts,
  getBestSellers,
  getNewArrivals,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  createReview,
} from '../controllers/productController.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/manage/all', protect, authorize('admin', 'vendor'), getManageProducts);
router.get('/featured', getFeaturedProducts);
router.get('/best-sellers', getBestSellers);
router.get('/new-arrivals', getNewArrivals);
router.get('/:slug', getProduct);
router.get('/:slug/related', getRelatedProducts);
router.post('/:slug/reviews', protect, createReview);

router.post('/', protect, authorize('admin', 'vendor'), createProduct);
router.put('/:id', protect, authorize('admin', 'vendor'), updateProduct);
router.delete('/:id', protect, authorize('admin', 'vendor'), deleteProduct);

export default router;
