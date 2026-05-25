const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticateUser } = require('../middlewares/auth');

// Get notifications
router.get('/', authenticateUser, notificationController.getNotifications);

// Get unread count
router.get('/unread-count', authenticateUser, notificationController.getUnreadCount);

// Mark notification as read
router.patch('/:notificationId/read', authenticateUser, notificationController.markAsRead);

// Mark all as read
router.patch('/mark-all-read', authenticateUser, notificationController.markAllAsRead);

// Mark all as seen
router.patch('/mark-all-seen', authenticateUser, notificationController.markAllAsSeen);

// Delete notification
router.delete('/:notificationId', authenticateUser, notificationController.deleteNotification);

// Clear all notifications
router.delete('/', authenticateUser, notificationController.clearAll);

module.exports = router;