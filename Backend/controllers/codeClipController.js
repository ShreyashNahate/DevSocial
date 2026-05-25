const CodeClip = require('../models/CodeClip'); 
const userModel = require('../models/User');
const NotificationService = require('../services/notificationService');
const redisService = require('../services/redisService');


const codeClipController = {
  // Get all clips with Redis caching
  getAllClips: async (req, res) => {
    try {
      const userId = req.user?.userId;
  
      // Try to get from cache first
      let clips = await redisService.getCachedClips();
      
      if (!clips) {
        console.log('Cache miss - fetching clips from DB');
        clips = await CodeClip.find()
          .populate("author", "name username avatar")
          .lean();
        
        // Cache the result
        await redisService.cacheClips(clips);
      } else {
        console.log('Cache hit - returning cached clips');
      }

      // Format clips with user-specific data
      const formattedClips = clips.map(clip => ({
        id: clip._id.toString(),
        title: clip.title,
        description: clip.description,
        videoUrl: clip.videoUrl,
        duration: clip.duration,
        tags: clip.tags,
        likes: Array.isArray(clip.likedBy) ? clip.likedBy.length : 0,
        comments: clip.comments,
        shares: clip.shares,
        views: clip.views || 0,
        createdAt: clip.createdAt,
        author: {
          name: clip.author?.name || "Unknown",
          handle: clip.author?.username || "unknown",
          avatar: clip.author?.avatar || "",
        },
        isLiked: userId && Array.isArray(clip.likedBy)
          ? clip.likedBy.some(id => id.toString() === userId.toString())
          : false,
      }));
  
      res.json(formattedClips);
    } catch (err) {
      console.error("Error fetching all clips:", err);
      res.status(500).json({ error: "Server error" });
    }
  },

  // Get single clip with Redis caching
  getClipById: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      // Try cache first
      let clip = await redisService.getCachedClip(id);

      if (!clip) {
        console.log('Cache miss - fetching clip from DB');
        clip = await CodeClip.findById(id)
          .populate("author", "name username avatar")
          .lean();

        if (!clip) {
          return res.status(404).json({ error: "Code Clip not found" });
        }

        // Cache the clip
        await redisService.cacheClip(id, clip);
      } else {
        console.log('Cache hit - returning cached clip');
      }

      // Track view with Redis (deduplicated per user)
      if (userId) {
        const newViewCount = await redisService.trackView('codeclip', id, userId);
        if (newViewCount !== null) {
          clip.views = newViewCount;
          // Async update to DB (don't await)
          CodeClip.findByIdAndUpdate(id, { views: newViewCount }).catch(err => 
            console.error('Failed to update views in DB:', err)
          );
        }
      }

      const formattedClip = {
        id: clip._id.toString(),
        title: clip.title,
        description: clip.description,
        videoUrl: clip.videoUrl,
        duration: clip.duration,
        tags: clip.tags,
        likes: Array.isArray(clip.likedBy) ? clip.likedBy.length : 0,
        comments: clip.comments,
        shares: clip.shares,
        views: clip.views || 0,
        createdAt: clip.createdAt,
        author: {
          name: clip.author?.name || "Unknown",
          handle: clip.author?.username || "unknown",
          avatar: clip.author?.avatar || "",
        },
        isLiked: userId && Array.isArray(clip.likedBy)
          ? clip.likedBy.some(id => id.toString() === userId.toString())
          : false,
      };

      res.json(formattedClip);
    } catch (err) {
      console.error("Error fetching clip by ID:", err);
      res.status(500).json({ error: "Failed to fetch clip" });
    }
  },

  // Like/unlike clip with Redis optimization
  likeClip: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.userId;

      if (!userId) {
        return res.status(401).json({ error: 'Authentication required' });
      }

      const clip = await CodeClip.findById(id).populate('author', 'name username avatar');
      if (!clip) {
        return res.status(404).json({ error: 'Code Clip not found' });
      }

      const alreadyLiked = clip.likedBy.some(id => id.toString() === userId.toString());
      const isLiking = !alreadyLiked;

      // Update DB
      if (alreadyLiked) {
        clip.likedBy.pull(userId);
      } else {
        clip.likedBy.push(userId);

        // Send notification
        if (clip.author && clip.author._id.toString() !== userId.toString()) {
          await NotificationService.notifyAboutLike(
            userId, 
            clip.author._id, 
            'clip', 
            clip._id, 
            clip.title
          );
        }
      }
     
      clip.likes = clip.likedBy.length;
      await clip.save();

      // Update Redis cache
      await redisService.cacheLikes('codeclip', id, clip.likes, clip.likedBy.map(id => id.toString()));
      
      // Invalidate clip caches
      await redisService.invalidateClipCache(id);

      // Publish like event via Redis pub/sub for real-time updates
      await redisService.publishLikeEvent('codeclip', id, userId, isLiking, clip.likes);

      res.json({
        message: 'Like status updated',
        likes: clip.likes,
        isLiked: isLiking
      });
    } catch (err) {
      console.error("Error updating clip like status:", err);
      res.status(500).json({ error: 'Failed to update like status' });
    }
  },

  // Get users who liked a clip
  getLikedByUsers: async (req, res) => {
    try {
      const { id } = req.params;
      const { limit = 50, offset = 0 } = req.query;

      const clip = await CodeClip.findById(id)
        .populate({
          path: 'likedBy',
          select: 'name username avatar',
          options: {
            limit: parseInt(limit),
            skip: parseInt(offset)
          }
        })
        .lean();

      if (!clip) {
        return res.status(404).json({ error: 'Code Clip not found' });
      }

      const users = clip.likedBy.map(user => ({
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        avatar: user.avatar
      }));

      res.json({
        users,
        total: clip.likes,
        hasMore: clip.likedBy.length === parseInt(limit)
      });
    } catch (err) {
      console.error("Error fetching liked by users:", err);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  },

  // Track view (separate endpoint for explicit view tracking)
  trackView: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      // Track in Redis
      const viewCount = await redisService.trackView('codeclip', id, userId);

      // Async update to DB
      if (viewCount !== null) {
        CodeClip.findByIdAndUpdate(id, { views: viewCount })
          .catch(err => console.error('Failed to update views in DB:', err));
      }

      res.json({ views: viewCount || 0 });
    } catch (err) {
      console.error("Error tracking view:", err);
      res.status(500).json({ error: 'Failed to track view' });
    }
  }
};

module.exports = codeClipController;