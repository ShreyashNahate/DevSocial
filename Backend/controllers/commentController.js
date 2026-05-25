const Comment = require("../models/Comment");
const userModel = require("../models/User"); // Ensure User model is accessible if needed elsewhere
const express = require("express");
const mongoose = require("mongoose");
const CodeSnippet = require("../models/CodeSnippet"); // Import CodeSnippet model for comment count updates
// const CodeSnippet = require("../models/CodeSnippet"); // Import CodeSnippet model for comment count updates

// Helper function to format a comment document/object for the frontend
const formatCommentForFrontend = (commentDoc, currentUserId) => {
  // Convert Mongoose document to plain object if it's not already lean
  const formatted = commentDoc.toObject ? commentDoc.toObject() : commentDoc;

  // Extract author details from the populated author.userId
  const authorDetails = formatted.author.userId;

  return {
    ...formatted,
    id: formatted._id.toString(), // Convert _id to id for frontend consistency
    author: {
      userId: authorDetails._id.toString(),
      name: authorDetails.name,
      avatar: authorDetails.avatar,
      handle: authorDetails.username,
      verified: authorDetails.verified,
    },
    isLiked: formatted.likes.includes(currentUserId),
    likes: formatted.likes.length, // Frontend expects a number, not an array
    // replyCount and replies will be handled by buildCommentTree or set to default for single replies
    // depth will be handled by buildCommentTree or set to default for new comments
  };
};

const commentController = {
  getComments: async (req, res) => {
    const { contentType, contentId } = req.params;
    try {
      const userId = req.user.userId; // Get current user ID from authenticated request

      // Fetch top-level comments
      const comments = await Comment.find({
        contentType,
        contentId,
        parentId: null,
      }).lean(); // Use .lean() for performance

      // Fetch all replies for these top-level comments in one go
      const topCommentIds = comments.map((c) => c._id);
      const replies = await Comment.find({ parentId: { $in: topCommentIds } }).lean();

      // Recursively build the nested comment structure
      const buildCommentTree = (currentComments, allReplies, currentUserId) => {
        return currentComments.map((c) => {
          const directReplies = allReplies.filter((r) => r.parentId && r.parentId.equals(c._id));
          const nestedReplies = buildCommentTree(directReplies, allReplies, currentUserId);

          // Format the current comment using the helper
          const formattedC = formatCommentForFrontend(c, currentUserId);

          return {
            ...formattedC,
            replies: nestedReplies.map(r => ({ ...r, depth: (formattedC.depth || 0) + 1 })), // Add depth to replies
            replyCount: nestedReplies.length, // Count only direct replies for this level
            depth: formattedC.depth || 0, // Ensure depth is set for top-level comments
          };
        });
      };

      const commentsWithReplies = buildCommentTree(comments, replies, userId);

      res.json(commentsWithReplies);
    } catch (error) {
      console.error('Error fetching comments:', error);
      res.status(500).json({ error: 'Failed to load comments' });
    }
  },

  postComments: async (req, res) => {
    const { contentType, contentId } = req.params;
    const { content, parentId } = req.body;

    try {
      // Create the comment
      const comment = await Comment.create({
        contentType,
        contentId, // This contentId is the string from the frontend
        author: {
          userId: new mongoose.Types.ObjectId(req.user.userId), // Use userId from authenticated user
        },
        content,
        parentId: parentId || null,
      });

      // Populate the author details for the response
      await comment.populate('author.userId', 'name avatar handle verified');

      // Increment comment count on the associated content
      if (contentType === 'code') {
        // Find the CodeSnippet by its custom 'id' field, then update its MongoDB '_id'
        const codeSnippet = await CodeSnippet.findOne({ id: contentId });
        if (codeSnippet) {
          await CodeSnippet.findByIdAndUpdate(codeSnippet._id, { $inc: { comments: 1 } });
        } else {
          console.warn(`CodeSnippet with id ${contentId} not found for comment count update.`);
        }
      } else if (contentType === 'story') { // Add this block for stories
        const StoryModel = require('../models/Story'); // Import Story model here
        const story = await StoryModel.findOne({ id: contentId });
        if (story) {
          await StoryModel.findByIdAndUpdate(story._id, { $inc: { comments: 1 } });
        } else {
          console.warn(`Story with id ${contentId} not found for comment count update.`);
        }
      }
      // Add similar logic for other content types (article, video, story) if they have comment counts

      // Format the new comment for the frontend response
      const formattedNewComment = formatCommentForFrontend(comment, req.user.userId);
      formattedNewComment.replyCount = 0; // New comments have no replies initially
      formattedNewComment.replies = []; // Ensure replies array is present but empty
      formattedNewComment.depth = parentId ? 1 : 0; // Set initial depth

      res.status(201).json(formattedNewComment);
    } catch (error) {
      console.error('Error posting comment:', error);
      res.status(500).json({ error: 'Failed to post comment' });
    }
  },

  patchComments: async (req, res) => { // This is for liking/unliking
    const { commentId } = req.params;
    try {
      const comment = await Comment.findById(commentId);
      if (!comment) return res.status(404).json({ error: 'Comment not found' });

      const userId = req.user.userId;
      const idx = comment.likes.indexOf(userId);

      let isLiked;
      if (idx === -1) {
        comment.likes.push(userId); // Add like
        isLiked = true;
      } else {
        comment.likes.splice(idx, 1); // Remove like
        isLiked = false;
      }
      await comment.save();

      res.json({ isLiked, likes: comment.likes.length });
    } catch (error) {
      console.error('Error liking/unliking comment:', error);
      res.status(500).json({ error: 'Failed to update like status' });
    }
  },

  updateComment: async (req, res) => {
    const { commentId } = req.params;
    const { content } = req.body;
    try {
      const comment = await Comment.findById(commentId);
      if (!comment) return res.status(404).json({ error: 'Comment not found' });

      // Ensure only the author can edit their comment
      if (comment.author.userId.toString() !== req.user.userId) {
        return res.status(403).json({ error: 'Unauthorized to edit this comment' });
      }

      comment.content = content;
      comment.isEdited = true;
      comment.updatedAt = new Date();
      await comment.save();

      // Populate author details for the response
      await comment.populate('author.userId', 'name avatar handle verified');

      // Format the updated comment for the frontend response
      const formattedUpdatedComment = formatCommentForFrontend(comment, req.user.userId);
      // Preserve replyCount and replies as they are not changed by content update
      formattedUpdatedComment.replyCount = comment.replyCount; // Assuming virtual is available or re-calculated
      formattedUpdatedComment.replies = comment.replies || []; // Ensure it's an array

      res.json(formattedUpdatedComment);
    } catch (error) {
      console.error('Error updating comment:', error);
      res.status(500).json({ error: 'Failed to update comment' });
    }
  },

  deleteComment: async (req, res) => {
    const { commentId } = req.params;
    try {
      const commentToDelete = await Comment.findById(commentId);
      if (!commentToDelete) return res.status(404).json({ error: 'Comment not found' });

      // Ensure only the author can delete their comment (or an admin)
      // For admin, you'd add: || req.user.role === 'admin'
      if (commentToDelete.author.userId.toString() !== req.user.userId) {
        return res.status(403).json({ error: 'Unauthorized to delete this comment' });
      }

      // Find all replies (and their replies recursively) to this comment
      const commentsToDeleteIds = [commentId];
      let currentLevelIds = [commentId];
      let deletedCount = 0;

      while (currentLevelIds.length > 0) {
        const nextLevelReplies = await Comment.find({ parentId: { $in: currentLevelIds } }, '_id');
        const nextLevelIds = nextLevelReplies.map(r => r._id.toString());
        commentsToDeleteIds.push(...nextLevelIds);
        currentLevelIds = nextLevelIds;
      }

      // Get the contentId and contentType before deleting
      const contentIdOfDeleted = commentToDelete.contentId; // This is the string ID
      const contentTypeOfDeleted = commentToDelete.contentType;

      // Delete all identified comments
      const result = await Comment.deleteMany({ _id: { $in: commentsToDeleteIds } });
      deletedCount = result.deletedCount;

      // Decrement comment count on the associated content
      if (contentTypeOfDeleted === 'code' && deletedCount > 0) {
        // Find the CodeSnippet by its custom 'id' field, then update its MongoDB '_id'
        const codeSnippet = await CodeSnippet.findOne({ id: contentIdOfDeleted });
        if (codeSnippet) {
          await CodeSnippet.findByIdAndUpdate(codeSnippet._id, { $inc: { comments: -deletedCount } });
        } else {
          console.warn(`CodeSnippet with id ${contentIdOfDeleted} not found for comment count decrement.`);
        }
      }
      // Add similar logic for other content types (article, video, story) if they have comment counts

      res.status(204).end(); // No content to send back
    } catch (error) {
      console.error('Error deleting comment:', error);
      res.status(500).json({ error: 'Failed to delete comment' });
    }
  },

  getReplies: async (req, res) => {
    const { commentId } = req.params;
    try {
      const userId = req.user.userId;

      const replies = await Comment.find({ parentId: commentId })
        .populate('author.userId', 'name avatar handle verified') // Populate author details
        .lean();

      const formattedReplies = replies.map(r => {
        const formatted = formatCommentForFrontend(r, userId);
        formatted.replyCount = 0; // Replies fetched this way won't have their own nested replies populated by default
        formatted.replies = []; // Ensure replies array is present but empty
        return formatted;
      });
      res.json(formattedReplies);
    } catch (error) {
      console.error('Error fetching replies:', error);
      res.status(500).json({ error: 'Failed to load replies' });
    }
  },
};

module.exports = commentController;
