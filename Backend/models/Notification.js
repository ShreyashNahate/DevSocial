const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: [
      'follow', 
      'like_clip', 
      'like_snippet', 
      'like_post', 
      'like_story',
      'comment_clip',
      'comment_snippet', 
      'comment_post',
      'comment_story',
      'upload_clip',
      'upload_snippet',
      'upload_post',
      'upload_story',
      'share',
      'mention',
      'system'
    ],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  relatedEntity: {
    entityType: {
      type: String,
      enum: ['clip', 'snippet', 'post', 'story', 'user', 'comment', null],
      default: null
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null
    }
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isSeen: {
    type: Boolean,
    default: false
  },
  metadata: {
    // Additional data specific to notification type
    contentPreview: { type: String, default: '' },
    entityTitle: { type: String, default: '' }
  }
}, {
  timestamps: true
});

// Index for efficient queries
NotificationSchema.index({ recipient: 1, createdAt: -1 });
NotificationSchema.index({ recipient: 1, isRead: 1 });
NotificationSchema.index({ recipient: 1, isSeen: 1 });
NotificationSchema.index({ sender: 1, type: 1 });

// Static methods for different notification types
NotificationSchema.statics.createFollowNotification = async function(recipientId, senderId) {
  const sender = await mongoose.model('User').findById(senderId).select('username name');
  if (!sender) throw new Error('Sender not found');
  
  return this.create({
    recipient: recipientId,
    sender: senderId,
    type: 'follow',
    message: `${sender.username} started following you`,
    relatedEntity: {
      entityType: 'user',
      entityId: senderId
    }
  });
};

NotificationSchema.statics.createUploadNotification = async function(senderId, entityType, entityId, entityTitle) {
  const sender = await mongoose.model('User').findById(senderId).select('username name');
  if (!sender) throw new Error('Sender not found');
  
  // Get sender's followers
  const senderWithFollowers = await mongoose.model('User')
    .findById(senderId)
    .populate('followers', '_id');
  
  if (!senderWithFollowers || !senderWithFollowers.followers.length) return [];
  
  const notifications = [];
  const message = getUploadMessage(sender.username, entityType, entityTitle);
  
  // Create notifications for all followers
  for (const follower of senderWithFollowers.followers) {
    const notification = await this.create({
      recipient: follower._id,
      sender: senderId,
      type: `upload_${entityType}`,
      message: message,
      relatedEntity: {
        entityType: entityType,
        entityId: entityId
      },
      metadata: {
        contentPreview: entityTitle.substring(0, 100),
        entityTitle: entityTitle
      }
    });
    notifications.push(notification);
  }
  
  return notifications;
};

NotificationSchema.statics.createLikeNotification = async function(
  senderId, 
  recipientId, 
  entityType, 
  entityId, 
  entityTitle
) {
  const sender = await mongoose.model('User').findById(senderId).select('username name');
  if (!sender) throw new Error('Sender not found');
  
  // Don't notify if user likes their own content
  if (senderId.toString() === recipientId.toString()) return null;
  
  return this.create({
    recipient: recipientId,
    sender: senderId,
    type: `like_${entityType}`,
    message: `${sender.username} liked your ${entityType}: ${entityTitle}`,
    relatedEntity: {
      entityType: entityType,
      entityId: entityId
    },
    metadata: {
      contentPreview: entityTitle.substring(0, 100),
      entityTitle: entityTitle
    }
  });
};

NotificationSchema.statics.createCommentNotification = async function(
  senderId, 
  recipientId, 
  entityType, 
  entityId, 
  entityTitle,
  commentPreview
) {
  const sender = await mongoose.model('User').findById(senderId).select('username name');
  if (!sender) throw new Error('Sender not found');
  
  // Don't notify if user comments on their own content
  if (senderId.toString() === recipientId.toString()) return null;
  
  return this.create({
    recipient: recipientId,
    sender: senderId,
    type: `comment_${entityType}`,
    message: `${sender.username} commented on your ${entityType}: "${commentPreview}"`,
    relatedEntity: {
      entityType: entityType,
      entityId: entityId
    },
    metadata: {
      contentPreview: commentPreview,
      entityTitle: entityTitle
    }
  });
};

// Helper function for upload messages
function getUploadMessage(username, entityType, entityTitle) {
  const entityNames = {
    clip: 'code clip',
    snippet: 'code snippet',
    post: 'post',
    story: 'story'
  };
  
  return `${username} uploaded a new ${entityNames[entityType]}: ${entityTitle}`;
}

// Method to mark as read
NotificationSchema.methods.markAsRead = async function() {
  this.isRead = true;
  return this.save();
};

// Static method to mark all notifications as seen for a user
NotificationSchema.statics.markAllAsSeen = async function(userId) {
  return this.updateMany(
    { recipient: userId, isSeen: false },
    { isSeen: true }
  );
};

module.exports = mongoose.model('Notification', NotificationSchema);