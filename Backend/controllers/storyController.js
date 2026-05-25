// controllers/storyController.js - Complete Implementation
const Story = require('../models/Story');
const User = require('../models/User');
const NotificationService = require('../services/notificationService');

const storyController = {
  // Create a new story
  createStory: async (req, res) => {
    try {
      const { title, content, type, language, codeContent, pollQuestion, pollOptions, imageUrl, thumbnail } = req.body;
      const authorId = req.user.userId;

      if (!title || !type || !authorId) {
        return res.status(400).json({ error: 'Title, type, and author are required.' });
      }

      const storyData = {
        id: `story-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
        title,
        type,
        author: authorId,
        thumbnail: thumbnail || '',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
      };

      // Type-specific data
      if (type === 'text') {
        storyData.content = content;
      } else if (type === 'code') {
        if (!language || !codeContent) {
          return res.status(400).json({ error: 'Code stories require language and code content.' });
        }
        storyData.code = { language, content: codeContent };
        storyData.content = content || '';
      } else if (type === 'poll') {
        if (!pollQuestion || !Array.isArray(pollOptions) || pollOptions.length < 2) {
          return res.status(400).json({ error: 'Poll stories require a question and at least two options.' });
        }
        storyData.poll = {
          question: pollQuestion,
          options: pollOptions.map(opt => ({ text: opt.text, votes: 0 })),
          totalVotes: 0,
          votedBy: []
        };
        storyData.content = content || '';
      } else if (type === 'image') {
        if (!imageUrl) {
          return res.status(400).json({ error: 'Image stories require an image URL.' });
        }
        storyData.imageUrl = imageUrl;
        storyData.content = content || '';
      }

      const newStory = await Story.create(storyData);

      // Add story to user's stories array
      await User.findByIdAndUpdate(
        authorId,
        { $push: { stories: newStory._id } },
        { new: true }
      );

      // Notify followers
      await NotificationService.notifyFollowersAboutUpload(
        authorId, 
        'story', 
        newStory._id, 
        title
      );

      // Populate author details
      await newStory.populate('author', 'name username avatar');

      res.status(201).json({
        message: 'Story created successfully',
        story: {
          ...newStory.toObject(),
          author: {
            id: newStory.author._id.toString(),
            name: newStory.author.name,
            handle: newStory.author.username,
            avatar: newStory.author.avatar,
          },
          isLiked: false,
          viewed: false,
        }
      });
    } catch (err) {
      console.error('Error creating story:', err);
      res.status(500).json({ error: 'Failed to create story', details: err.message });
    }
  },

  // Get all stories with user engagement status
  getAllStories: async (req, res) => {
    try {
      const userId = req.user?.userId;

      const stories = await Story.find()
        .populate('author', 'name username avatar')
        .populate('viewedBy.user', 'name avatar')
        .populate('commentsList.user', 'name avatar')
        .sort({ createdAt: -1 })
        .lean();

      const formattedStories = stories.map(story => {
        const isViewed = userId && story.viewedBy.some(
          view => view.user && view.user._id.toString() === userId
        );
        const isLiked = userId && story.likedBy.map(id => id.toString()).includes(userId);
        
        return {
          id: story.id,
          title: story.title,
          content: story.content,
          type: story.type,
          author: {
            id: story.author._id.toString(),
            name: story.author.name,
            handle: story.author.username,
            avatar: story.author.avatar,
          },
          timeAgo: getTimeAgo(story.createdAt),
          thumbnail: story.thumbnail,
          code: story.code,
          poll: story.poll ? {
            ...story.poll,
            hasVoted: userId && story.poll.votedBy.map(id => id.toString()).includes(userId)
          } : undefined,
          imageUrl: story.imageUrl,
          viewed: isViewed,
          views: story.views,
          viewedBy: story.viewedBy.slice(0, 10).map(view => ({
            user: {
              id: view.user._id.toString(),
              name: view.user.name,
              avatar: view.user.avatar
            },
            viewedAt: view.viewedAt
          })),
          likes: story.likes,
          isLiked: isLiked,
          comments: story.comments,
          commentsList: story.commentsList.slice(0, 5).map(comment => ({
            id: comment._id.toString(),
            user: {
              id: comment.user._id.toString(),
              name: comment.user.name,
              avatar: comment.user.avatar
            },
            text: comment.text,
            createdAt: comment.createdAt
          })),
          expiresAt: story.expiresAt
        };
      });

      res.json(formattedStories);
    } catch (err) {
      console.error('Error fetching all stories:', err);
      res.status(500).json({ error: 'Server error', details: err.message });
    }
  },

  // Get stories by a specific user
  getUserStories: async (req, res) => {
    try {
      const { userId } = req.params;
      const currentUserId = req.user?.userId;

      const stories = await Story.find({ author: userId })
        .populate('author', 'name username avatar')
        .sort({ createdAt: -1 })
        .lean();

      const formattedStories = stories.map(story => {
        const isViewed = currentUserId && story.viewedBy.some(
          view => view.user && view.user.toString() === currentUserId
        );
        const isLiked = currentUserId && story.likedBy.map(id => id.toString()).includes(currentUserId);

        return {
          id: story.id,
          title: story.title,
          content: story.content,
          type: story.type,
          author: {
            id: story.author._id.toString(),
            name: story.author.name,
            handle: story.author.username,
            avatar: story.author.avatar,
          },
          timeAgo: getTimeAgo(story.createdAt),
          thumbnail: story.thumbnail,
          code: story.code,
          poll: story.poll,
          imageUrl: story.imageUrl,
          viewed: isViewed,
          views: story.views,
          likes: story.likes,
          isLiked: isLiked,
          comments: story.comments,
          expiresAt: story.expiresAt
        };
      });

      res.json(formattedStories);
    } catch (err) {
      console.error('Error fetching user stories:', err);
      res.status(500).json({ error: 'Failed to fetch user stories', details: err.message });
    }
  },

  // Like/unlike a story
  likeStory: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const story = await Story.findOne({ id }).populate('author');

      if (!story) {
        return res.status(404).json({ error: 'Story not found' });
      }

      const userLikedIndex = story.likedBy.findIndex(uid => uid.toString() === userId);

      if (userLikedIndex === -1) {
        // Add like
        story.likedBy.push(userId);
        story.likes = (story.likes || 0) + 1;
        
        // Notify story author if it's not their own story
        if (story.author && story.author._id.toString() !== userId) {
          await NotificationService.notifyAboutLike(
            userId, 
            story.author._id, 
            'story', 
            story._id, 
            story.title
          );
        }
      } else {
        // Remove like
        story.likedBy.splice(userLikedIndex, 1);
        story.likes = Math.max(0, (story.likes || 0) - 1);
      }

      await story.save();

      res.json({
        message: 'Like status updated',
        likes: story.likes,
        isLiked: userLikedIndex === -1
      });

    } catch (err) {
      console.error('Error liking story:', err);
      res.status(500).json({ error: 'Failed to update like status', details: err.message });
    }
  },

  // Mark story as viewed
  viewStory: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const story = await Story.findOne({ id });

      if (!story) {
        return res.status(404).json({ error: 'Story not found' });
      }

      // Check if user already viewed this story
      const alreadyViewed = story.viewedBy.some(
        view => view.user && view.user.toString() === userId
      );

      if (!alreadyViewed) {
        story.viewedBy.push({ user: userId });
        story.views = (story.views || 0) + 1;
        await story.save();

        // Notify story author if it's not their own story
        if (story.author.toString() !== userId) {
          await NotificationService.notifyAboutStoryView(
            userId,
            story.author,
            story._id,
            story.title
          );
        }
      }

      res.json({ 
        message: 'Story viewed',
        views: story.views,
        viewed: true
      });
    } catch (err) {
      console.error('Error marking story as viewed:', err);
      res.status(500).json({ error: 'Failed to mark story as viewed', details: err.message });
    }
  },

  // Add comment to story
  addComment: async (req, res) => {
    try {
      const { id } = req.params;
      const { text } = req.body;
      const userId = req.user.userId;

      if (!text || text.trim() === '') {
        return res.status(400).json({ error: 'Comment text is required' });
      }

      const story = await Story.findOne({ id }).populate('author');

      if (!story) {
        return res.status(404).json({ error: 'Story not found' });
      }

      const newComment = {
        user: userId,
        text: text.trim(),
        createdAt: new Date()
      };

      story.commentsList.push(newComment);
      story.comments = (story.comments || 0) + 1;
      
      await story.save();

      // Populate the new comment with user details
      await story.populate('commentsList.user', 'name avatar');

      const addedComment = story.commentsList[story.commentsList.length - 1];

      // Notify story author if it's not their own comment
      if (story.author && story.author._id.toString() !== userId) {
        await NotificationService.notifyAboutComment(
          userId,
          story.author._id,
          'story',
          story._id,
          story.title,
          text
        );
      }

      res.status(201).json({
        message: 'Comment added successfully',
        comment: {
          id: addedComment._id.toString(),
          user: {
            id: addedComment.user._id.toString(),
            name: addedComment.user.name,
            avatar: addedComment.user.avatar
          },
          text: addedComment.text,
          createdAt: addedComment.createdAt
        },
        totalComments: story.comments
      });
    } catch (err) {
      console.error('Error adding comment:', err);
      res.status(500).json({ error: 'Failed to add comment', details: err.message });
    }
  },

  // Get story comments
  getComments: async (req, res) => {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const story = await Story.findOne({ id })
        .populate('commentsList.user', 'name avatar')
        .select('commentsList')
        .lean();

      if (!story) {
        return res.status(404).json({ error: 'Story not found' });
      }

      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;

      const comments = story.commentsList
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(startIndex, endIndex)
        .map(comment => ({
          id: comment._id.toString(),
          user: {
            id: comment.user._id.toString(),
            name: comment.user.name,
            avatar: comment.user.avatar
          },
          text: comment.text,
          createdAt: comment.createdAt
        }));

      res.json({
        comments,
        totalComments: story.commentsList.length,
        currentPage: parseInt(page),
        totalPages: Math.ceil(story.commentsList.length / limit)
      });
    } catch (err) {
      console.error('Error fetching comments:', err);
      res.status(500).json({ error: 'Failed to fetch comments', details: err.message });
    }
  },

  // Vote on a poll story
  // In storyController.js - Fix the votePollStory function
votePollStory: async (req, res) => {
  try {
    const { id } = req.params;
    const { optionIndex } = req.body;
    const userId = req.user.userId;

    console.log(`Vote request: story=${id}, option=${optionIndex}, user=${userId}`);

    // Find the story with proper error handling
    const story = await Story.findOne({ id });
    if (!story) {
      console.log('Story not found:', id);
      return res.status(404).json({ error: 'Story not found' });
    }

    console.log('Found story:', story.title, 'Type:', story.type);

    // Validate story type and poll existence
    if (story.type !== 'poll') {
      console.log('Story is not a poll:', story.type);
      return res.status(400).json({ error: 'This is not a poll story.' });
    }

    if (!story.poll) {
      console.log('Poll data missing from story');
      return res.status(400).json({ error: 'Poll data is missing.' });
    }

    // Ensure poll structure is correct
    if (!story.poll.options || !Array.isArray(story.poll.options)) {
      console.log('Poll options are invalid');
      return res.status(400).json({ error: 'Poll options are invalid.' });
    }

    // Validate option index
    if (optionIndex < 0 || optionIndex >= story.poll.options.length) {
      console.log('Invalid option index:', optionIndex, 'Options length:', story.poll.options.length);
      return res.status(400).json({ error: 'Invalid poll option index.' });
    }

    // Ensure votedBy array exists
    if (!story.poll.votedBy) {
      story.poll.votedBy = [];
    }

    // Check if user has already voted
    const userIdStr = userId.toString();
    const hasVoted = story.poll.votedBy.some(voterId => voterId.toString() === userIdStr);
    
    if (hasVoted) {
      console.log('User already voted:', userId);
      return res.status(400).json({ error: 'You have already voted on this poll.' });
    }

    console.log('Before vote - Option votes:', story.poll.options[optionIndex].votes);
    console.log('Before vote - Total votes:', story.poll.totalVotes);

    // Record the vote
    story.poll.options[optionIndex].votes += 1;
    story.poll.totalVotes += 1;
    story.poll.votedBy.push(userId);

    console.log('After vote - Option votes:', story.poll.options[optionIndex].votes);
    console.log('After vote - Total votes:', story.poll.totalVotes);

    // Save the story
    await story.save();
    console.log('Story saved successfully');

    // Send response with updated poll data
    res.json({
      message: 'Vote cast successfully',
      poll: {
        question: story.poll.question,
        options: story.poll.options,
        totalVotes: story.poll.totalVotes,
        hasVoted: true
      }
    });

  } catch (err) {
    console.error('Error voting on poll story:', err);
    console.error('Error stack:', err.stack);
    res.status(500).json({ 
      error: 'Failed to cast vote', 
      details: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
},

  // Delete a story
  deleteStory: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      const story = await Story.findOne({ id });

      if (!story) {
        return res.status(404).json({ error: 'Story not found' });
      }

      // Check if user is the author
      if (story.author.toString() !== userId) {
        return res.status(403).json({ error: 'You can only delete your own stories' });
      }

      await Story.deleteOne({ id });

      // Remove story from user's stories array
      await User.findByIdAndUpdate(
        userId,
        { $pull: { stories: story._id } }
      );

      res.json({ message: 'Story deleted successfully' });
    } catch (err) {
      console.error('Error deleting story:', err);
      res.status(500).json({ error: 'Failed to delete story', details: err.message });
    }
  },

  // Get story viewers
  getStoryViewers: async (req, res) => {
    try {
      const { id } = req.params;
      const { page = 1, limit = 50 } = req.query;

      const story = await Story.findOne({ id })
        .populate('viewedBy.user', 'name username avatar')
        .select('viewedBy')
        .lean();

      if (!story) {
        return res.status(404).json({ error: 'Story not found' });
      }

      const startIndex = (page - 1) * limit;
      const endIndex = page * limit;

      const viewers = story.viewedBy
        .sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt))
        .slice(startIndex, endIndex)
        .map(view => ({
          user: {
            id: view.user._id.toString(),
            name: view.user.name,
            username: view.user.username,
            avatar: view.user.avatar
          },
          viewedAt: view.viewedAt
        }));

      res.json({
        viewers,
        totalViewers: story.viewedBy.length,
        currentPage: parseInt(page),
        totalPages: Math.ceil(story.viewedBy.length / limit)
      });
    } catch (err) {
      console.error('Error fetching story viewers:', err);
      res.status(500).json({ error: 'Failed to fetch viewers', details: err.message });
    }
  }
};

// Helper function to calculate time ago
function getTimeAgo(date) {
  const now = new Date();
  const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
  
  if (diffInSeconds < 60) return `${diffInSeconds}s`;
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
  return `${Math.floor(diffInSeconds / 86400)}d`;
}

module.exports = storyController;