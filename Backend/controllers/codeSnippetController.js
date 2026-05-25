const CodeSnippet = require("../models/CodeSnippet"); // Make sure this is imported
const userModel = require("../models/User");
const express = require('express');
const NotificationService = require('../services/notificationService');
const redisService = require('../services/redisService');

const codeSnippetController = {
  getAllSnippets: async (req, res) => {
    try {
      const userId = req.user.userId;
      let snippets = await redisService.getCachedSnippets();
      if (!snippets) {
        console.log('Cache miss - fetching snippets from DB');
        snippets = await CodeSnippet.find()
          .populate({ path: "author", select: "name username avatar" })
          .lean();
        
        // Cache result
        await redisService.cacheSnippets(snippets);
      } else {
        console.log('Cache hit - returning cached snippets');
      }
  
      const formatted = snippets.map(s => ({
        ...s,
        isLiked: s.likedBy.includes(userId),
        isBookmarked: s.bookmarkedBy.includes(userId),
        stats: {
          likes: s.likes,
          bookmarks: s.bookmarks,
          forks: s.forks,
          views: s.views,
          comments: s.comments
        }
      }));
  
      res.json(formatted);
    } catch (err) {
      console.error("Error fetching all snippets:", err);
      res.status(500).json({ error: "Server error" });
    }
  },
  
  likeSnippet: async (req, res) => {
    try {
      const snippet = await CodeSnippet.findOne({ id: req.params.id });
      const userId = req.user.userId;
  
      if (!snippet) return res.status(404).json({ error: 'Snippet not found' });
  
      const alreadyLiked = snippet.likedBy.includes(userId);
  
      if (alreadyLiked) {
        snippet.likedBy.pull(userId);
        snippet.likes = Math.max(0, snippet.likes - 1);
      } else {
        snippet.likedBy.push(userId);
        snippet.likes += 1;

        if (snippet.author && snippet.author._id.toString() !== userId) {
          await NotificationService.notifyAboutLike(
            userId, 
            snippet.author._id, 
            'snippet', 
            snippet._id, 
            snippet.title
          );
        }
    
      }

     
      await snippet.save();

      await redisService.cacheLikes('snippet', snippet._id.toString(), snippet.likes, snippet.likedBy.map(id => id.toString()));
      
      // Invalidate snippet caches
      await redisService.invalidateSnippetCache(snippet.id);

      // Publish like event for real-time updates
      await redisService.publishLikeEvent('snippet', snippet._id.toString(), userId, isLiking, snippet.likes);
  
      res.json({
        message: 'Like updated',
        likes: snippet.likes,
        isLiked: !alreadyLiked
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update like' });
    }
  },  

  bookmarkSnippet: async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId; // or req.user.id depending on middleware
  
    try {
      const snippet = await CodeSnippet.findOne({ id }); // if you use id like 'snippet-123'
      if (!snippet) return res.status(404).json({ error: 'Snippet not found' });
  
      const alreadyBookmarked = snippet.bookmarkedBy.includes(userId);
  
      if (alreadyBookmarked) {
        snippet.bookmarkedBy.pull(userId);
        snippet.bookmarks = Math.max((snippet.bookmarks || 0) - 1, 0);
      } else {
        snippet.bookmarkedBy.push(userId);
        snippet.bookmarks = (snippet.bookmarks || 0) + 1;
      }
  
      await snippet.save();
  
      res.json({
        bookmarks: snippet.bookmarks,
        isBookmarked: !alreadyBookmarked
      });
    } catch (err) {
      console.error("Bookmark error:", err);
      res.status(500).json({ error: 'Server error' });
    }
  },  

  trackView: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      // Track in Redis
      const viewCount = await redisService.trackView('snippet', id, userId);

      // Async update to DB
      if (viewCount !== null) {
        CodeSnippet.findOneAndUpdate({ id }, { views: viewCount })
          .catch(err => console.error('Failed to update snippet views in DB:', err));
      }

      res.json({ views: viewCount || 0 });
    } catch (err) {
      console.error("Error tracking snippet view:", err);
      res.status(500).json({ error: 'Failed to track view' });
    }
  },

  getLikedByUsers: async (req, res) => {
    try {
      const { id } = req.params;
      const { limit = 50, offset = 0 } = req.query;

      const snippet = await CodeSnippet.findOne({ id })
        .populate({
          path: 'likedBy',
          select: 'name username avatar',
          options: {
            limit: parseInt(limit),
            skip: parseInt(offset)
          }
        })
        .lean();

      if (!snippet) {
        return res.status(404).json({ error: 'Snippet not found' });
      }

      const users = snippet.likedBy.map(user => ({
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        avatar: user.avatar
      }));

      res.json({
        users,
        total: snippet.likes,
        hasMore: snippet.likedBy.length === parseInt(limit)
      });
    } catch (err) {
      console.error("Error fetching liked by users:", err);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  },
  
  
  // Fork snippet
  forkSnippet: async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;
  
    try {
      const original = await CodeSnippet.findOne({ id });
      if (!original) return res.status(404).json({ error: 'Snippet not found' });
  
      const forkedSnippet = new CodeSnippet({
        id: `snippet-${Date.now()}`,
        title: original.title,
        description: original.description,
        code: original.code,
        language: original.language,
        difficulty: original.difficulty,
        tags: [...original.tags],
        likes: 0,
        bookmarks: 0,
        forks: 0,
        views: 0,
        comments: 0,
        author: userId,
        likedBy: [],
        bookmarkedBy: [],
      });
  
      await forkedSnippet.save();
  
      // Update forks count on original snippet
      original.forks = (original.forks || 0) + 1;
      await original.save();
  
      return res.status(201).json({
        forks: original.forks,
        isForked: true,
      });
    } catch (err) {
      console.error("Fork error:", err);
      return res.status(500).json({ error: "Server error" });
    }
  },  
  
};

module.exports = codeSnippetController;
