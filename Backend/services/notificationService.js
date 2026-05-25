const Notification = require('../models/Notification');
const User = require('../models/User');

class NotificationService {
  // Notify followers about new upload
  static async notifyFollowersAboutUpload(userId, entityType, entityId, entityTitle) {
    try {
      await Notification.createUploadNotification(userId, entityType, entityId, entityTitle);
      console.log(`Notifications sent for ${entityType} upload: ${entityTitle}`);
    } catch (error) {
      console.error('Error sending upload notifications:', error);
    }
  }

  // Notify about likes
  static async notifyAboutLike(likeUserId, contentOwnerId, entityType, entityId, entityTitle) {
    try {
      await Notification.createLikeNotification(likeUserId, contentOwnerId, entityType, entityId, entityTitle);
      console.log(`Like notification sent for ${entityType}: ${entityTitle}`);
    } catch (error) {
      console.error('Error sending like notification:', error);
    }
  }

  // Notify about comments
  static async notifyAboutComment(commentUserId, contentOwnerId, entityType, entityId, entityTitle, commentText) {
    try {
      const commentPreview = commentText.length > 50 
        ? commentText.substring(0, 50) + '...' 
        : commentText;
      
      await Notification.createCommentNotification(
        commentUserId, 
        contentOwnerId, 
        entityType, 
        entityId, 
        entityTitle, 
        commentPreview
      );
      console.log(`Comment notification sent for ${entityType}: ${entityTitle}`);
    } catch (error) {
      console.error('Error sending comment notification:', error);
    }
  }

  // Notify about new follower
  static async notifyAboutNewFollower(followerId, followedUserId) {
    try {
      await Notification.createFollowNotification(followedUserId, followerId);
      console.log(`Follow notification sent to user: ${followedUserId}`);
    } catch (error) {
      console.error('Error sending follow notification:', error);
    }
  }

  // Get user's unread notification count
  static async getUnreadCount(userId) {
    try {
      return await Notification.countDocuments({ 
        recipient: userId, 
        isRead: false 
      });
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  // Mark notifications as read
  static async markAsRead(notificationId, userId) {
    try {
      const notification = await Notification.findOne({
        _id: notificationId,
        recipient: userId
      });
      
      if (notification) {
        notification.isRead = true;
        await notification.save();
      }
      
      return notification;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }
}

module.exports = NotificationService;