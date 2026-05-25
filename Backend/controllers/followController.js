// controllers/followController.js
const User = require('../models/User');
const mongoose = require('mongoose');
// Add this import
const NotificationService = require('../services/notificationService'); // Add this


const followController = {
  followUser: async (req, res) => {
    try {
      const { userId } = req.user;
      const { targetUserId } = req.params;

      // Validate ObjectIds
      if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }

      if (userId === targetUserId) {
        return res.status(400).json({ error: 'You cannot follow yourself' });
      }

      const user = await User.findById(userId);
      const targetUser = await User.findById(targetUserId);

      if (!user) {
        return res.status(404).json({ error: 'Current user not found' });
      }

      if (!targetUser) {
        return res.status(404).json({ error: 'Target user not found' });
      }

      // Check if already following
      const isAlreadyFollowing = user.following.some(id => id.toString() === targetUserId);
      if (isAlreadyFollowing) {
        return res.status(400).json({ error: 'Already following this user' });
      }

      // Use transactions to ensure data consistency
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        // Add to following list
        const updatedUser = await User.findByIdAndUpdate(
          userId,
          { 
            $addToSet: { following: targetUserId },
            $inc: { systemFollowing: 1 }  // Increment following count
          },
          { session, new: true }
        );

        // Add to target user's followers list
        const updatedTargetUser = await User.findByIdAndUpdate(
          targetUserId,
          { 
            $addToSet: { followers: userId },
            $inc: { systemFollowers: 1 }  // Increment followers count
          },
          { session, new: true }
        );
        await NotificationService.notifyAboutNewFollower(userId, targetUserId);
        await session.commitTransaction();

        res.status(200).json({
          message: 'Successfully followed user',
          targetUser: {
            followers: updatedTargetUser.systemFollowers || updatedTargetUser.followers.length,
            following: updatedTargetUser.systemFollowing || updatedTargetUser.following.length
          },
          currentUser: {
            followers: updatedUser.systemFollowers || updatedUser.followers.length,
            following: updatedUser.systemFollowing || updatedUser.following.length
          },
          isFollowing: true
        });
      } catch (error) {
        await session.abortTransaction();
        throw error;
      } finally {
        session.endSession();
      }
    } catch (error) {
      console.error('Follow error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  unfollowUser: async (req, res) => {
    try {
      const { userId } = req.user;
      const { targetUserId } = req.params;

      // Validate ObjectIds
      if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }

      const user = await User.findById(userId);
      const targetUser = await User.findById(targetUserId);

      if (!user) {
        return res.status(404).json({ error: 'Current user not found' });
      }

      if (!targetUser) {
        return res.status(404).json({ error: 'Target user not found' });
      }

      // Check if actually following
      const isFollowing = user.following.some(id => id.toString() === targetUserId);
      if (!isFollowing) {
        return res.status(400).json({ error: 'Not following this user' });
      }

      // Use transactions to ensure data consistency
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        // Remove from following list
        const updatedUser = await User.findByIdAndUpdate(
          userId,
          { 
            $pull: { following: targetUserId },
            $inc: { systemFollowing: -1 }  // Decrement following count
          },
          { session, new: true }
        );

        // Remove from target user's followers list
        const updatedTargetUser = await User.findByIdAndUpdate(
          targetUserId,
          { 
            $pull: { followers: userId },
            $inc: { systemFollowers: -1 }  // Decrement followers count
          },
          { session, new: true }
        );

        await session.commitTransaction();

        res.status(200).json({
          message: 'Successfully unfollowed user',
          targetUser: {
            followers: updatedTargetUser.systemFollowers || updatedTargetUser.followers.length,
            following: updatedTargetUser.systemFollowing || updatedTargetUser.following.length
          },
          currentUser: {
            followers: updatedUser.systemFollowers || updatedUser.followers.length,
            following: updatedUser.systemFollowing || updatedUser.following.length
          },
          isFollowing: false
        });
      } catch (error) {
        await session.abortTransaction();
        throw error;
      } finally {
        session.endSession();
      }
    } catch (error) {
      console.error('Unfollow error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  checkFollowStatus: async (req, res) => {
    try {
      const { userId } = req.user;
      const { targetUserId } = req.params;

      // Validate ObjectIds
      if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }

      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      const isFollowing = user.following.some(id => id.toString() === targetUserId);

      res.status(200).json({ isFollowing });
    } catch (error) {
      console.error('Check follow status error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  getFollowers: async (req, res) => {
    try {
      const { userId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }

      const user = await User.findById(userId)
        .populate({
          path: 'followers',
          select: 'username name avatar bio'
        });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.status(200).json({
        followers: user.followers,
        count: user.systemFollowers || user.followers.length
      });
    } catch (error) {
      console.error('Get followers error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  getFollowing: async (req, res) => {
    try {
      const { userId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ error: 'Invalid user ID' });
      }

      const user = await User.findById(userId)
        .populate({
          path: 'following',
          select: 'username name avatar bio'
        });

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      res.status(200).json({
        following: user.following,
        count: user.systemFollowing || user.following.length
      });
    } catch (error) {
      console.error('Get following error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  // Sync follower/following counts (useful for fixing inconsistencies)
  syncFollowerCounts: async (req, res) => {
    try {
      const { userId } = req.params;

      const user = await User.findById(userId)
        .populate('followers')
        .populate('following');

      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Update system counts to match actual array lengths
      user.systemFollowers = user.followers.length;
      user.systemFollowing = user.following.length;
      await user.save();

      res.status(200).json({
        message: 'Counts synchronized',
        followers: user.systemFollowers,
        following: user.systemFollowing
      });
    } catch (error) {
      console.error('Sync counts error:', error);
      res.status(500).json({ error: error.message });
    }
  }
};

module.exports = followController;