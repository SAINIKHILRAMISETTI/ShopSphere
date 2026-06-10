import Notification from '../models/Notification.js';

export const getNotifications = async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(50);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  res.status(200).json({ success: true, notifications, unreadCount });
};

export const markAsRead = async (req, res) => {
  await Notification.updateMany(
    { user: req.user._id, _id: { $in: req.body.ids || [] } },
    { isRead: true }
  );
  res.status(200).json({ success: true, message: 'Notifications marked as read' });
};

export const markAllAsRead = async (req, res) => {
  await Notification.updateMany({ user: req.user._id }, { isRead: true });
  res.status(200).json({ success: true, message: 'All notifications marked as read' });
};
