import express from 'express';
import { protect } from '../middleware/auth.js';
import { getNotifications, markAsRead, markAllAsRead } from '../controllers/notificationController.js';

const router = express.Router();

router.use(protect);
router.get('/', getNotifications);
router.put('/read', markAsRead);
router.put('/read-all', markAllAsRead);

export default router;
