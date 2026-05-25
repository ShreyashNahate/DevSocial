const Notification = require('../models/Notification');
const mongoose = require('mongoose');

const notificationController = {
  // Get all notifications for authenticated user
  getNotifications: async (req, res) => {
    try {
      const { userId } = req.user;
      const { page = 1, limit = 20, unreadOnly = false } = req.query;

      const query = { recipient: userId };
      if (unreadOnly === 'true') {
        query.isRead = false;
      }

      const notifications = await Notification.find(query)
        .populate('sender', 'username name avatar')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await Notification.countDocuments(query);

      res.status(200).json({
        notifications,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        total,
        unreadCount: await Notification.countDocuments({ recipient: userId, isRead: false })
      });
    } catch (error) {
      console.error('Get notifications error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Mark notification as read
  markAsRead: async (req, res) => {
    try {
      const { notificationId } = req.params;
      const { userId } = req.user;

      const notification = await Notification.findOne({
        _id: notificationId,
        recipient: userId
      });

      if (!notification) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      notification.isRead = true;
      await notification.save();

      res.status(200).json({ message: 'Notification marked as read', notification });
    } catch (error) {
      console.error('Mark as read error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Mark all notifications as read
  markAllAsRead: async (req, res) => {
    try {
      const { userId } = req.user;

      await Notification.updateMany(
        { recipient: userId, isRead: false },
        { isRead: true }
      );

      // Update user's last notification read time
      await mongoose.model('User').findByIdAndUpdate(userId, {
        lastNotificationRead: new Date()
      });

      res.status(200).json({ message: 'All notifications marked as read' });
    } catch (error) {
      console.error('Mark all as read error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Mark all notifications as seen (for notification badge)
  markAllAsSeen: async (req, res) => {
    try {
      const { userId } = req.user;

      await Notification.markAllAsSeen(userId);

      res.status(200).json({ message: 'All notifications marked as seen' });
    } catch (error) {
      console.error('Mark all as seen error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Get unread notification count
  getUnreadCount: async (req, res) => {
    try {
      const { userId } = req.user;

      const unreadCount = await Notification.countDocuments({
        recipient: userId,
        isRead: false
      });

      const unseenCount = await Notification.countDocuments({
        recipient: userId,
        isSeen: false
      });

      res.status(200).json({ unreadCount, unseenCount });
    } catch (error) {
      console.error('Get unread count error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Delete a notification
  deleteNotification: async (req, res) => {
    try {
      const { notificationId } = req.params;
      const { userId } = req.user;

      const notification = await Notification.findOneAndDelete({
        _id: notificationId,
        recipient: userId
      });

      if (!notification) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      res.status(200).json({ message: 'Notification deleted successfully' });
    } catch (error) {
      console.error('Delete notification error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Clear all notifications
  clearAll: async (req, res) => {
    try {
      const { userId } = req.user;

      await Notification.deleteMany({ recipient: userId });

      res.status(200).json({ message: 'All notifications cleared' });
    } catch (error) {
      console.error('Clear all notifications error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = notificationController;