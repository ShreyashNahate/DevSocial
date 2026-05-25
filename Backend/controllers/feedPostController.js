const FeedPost = require('../models/FeedPost');
const User = require('../models/User'); // Assuming User model is available
const NotificationService = require('../services/notificationService');
const redisService = require('../services/redisService');

const feedPostController = {
  getAllFeedPosts: async (req, res) => {
    try {
      const userId = req.user?.userId; // Get logged-in user ID from auth middleware

      // Fetch all feed posts EXCEPT those of type 'video'
      const posts = await FeedPost.find({ type: { $ne: 'video' } })
        .populate('user', 'name username avatar') // Populate user details
        .sort({ createdAt: -1 }) // Sort by newest first
        .lean(); // Return plain JavaScript objects

      const formattedPosts = posts.map(post => ({
        id: post._id.toString(),
        type: post.type,
        title: post.title,
        content: post.content,
        code: post.code,
        images: post.images,
        link: post.link,
        tags: post.tags,
        likes: Array.isArray(post.likedBy) ? post.likedBy.length : 0,
        comments: post.comments,
        shares: post.shares,
        createdAt: post.createdAt,
        user: {
          name: post.user?.name || "Unknown",
          handle: post.user?.username || "unknown",
          avatar: post.user?.avatar || "",
        },
        isLiked: userId && Array.isArray(post.likedBy)
          ? post.likedBy.map(id => id.toString()).includes(userId)
          : false,
      }));

      res.json(formattedPosts);
    } catch (err) {
      console.error("Error fetching feed posts:", err);
      res.status(500).json({ error: "Server error" });
    }
  },

  likeFeedPost: async (req, res) => {
    try {
      const { postId } = req.params;
      const userId = req.user.userId; // From auth middleware

      const post = await FeedPost.findById(postId);

      if (!post) {
        return res.status(404).json({ error: 'Feed post not found' });
      }

      const likedBy = post.likedBy || [];
      const userLikedIndex = likedBy.findIndex(id => id.toString() === userId);

      if (userLikedIndex === -1) {
        // User has not liked, add like
        post.likedBy.push(userId);
        post.likes = (post.likes || 0) + 1;
      } else {
        // User has liked, remove like
        post.likedBy.splice(userLikedIndex, 1);
        post.likes = (post.likes || 0) - 1;
        if (post.user && post.user._id.toString() !== userId) {
          await NotificationService.notifyAboutLike(
            userId, 
            post.user._id, 
            'post', 
            post._id, 
            post.title || 'your post'
          );
        }
      }

      await post.save();

      res.json({
        message: 'Like status updated',
        likes: post.likes,
        isLiked: userLikedIndex === -1 // True if it was just liked, false if unliked
      });

    } catch (err) {
      console.error("Error liking feed post:", err);
      res.status(500).json({ error: "Server error" });
    }
  },
  getAllFeedVideos: async (req, res) => {
    try {
      const userId = req.user?.userId;

      const videos = await FeedPost.find({ type: 'video' })
        .populate('user', 'name username avatar')
        .sort({ createdAt: -1 })
        .lean();

      const formattedVideos = videos.map(video => ({
        id: video._id.toString(),
        title: video.title,
        description: video.content, // Map content to description for VideoClip
        videoUrl: video.video?.url,
        thumbnailUrl: video.video?.thumbnailUrl,
        duration: video.video?.duration,
        author: {
          name: video.user?.name || "Unknown",
          handle: video.user?.username || "unknown",
          avatar: video.user?.avatar || "",
        },
        tags: video.tags,
        likes: Array.isArray(video.likedBy) ? video.likedBy.length : 0,
        comments: video.comments,
        shares: video.shares,
        views: video.views,
        createdAt: video.createdAt,
        isLiked: userId && Array.isArray(video.likedBy)
          ? video.likedBy.map(id => id.toString()).includes(userId)
          : false,
      }));
      res.json(formattedVideos);
    } catch (err) {
      console.error("Error fetching feed videos:", err);
      res.status(500).json({ error: "Server error" });
    }
  },

  likeVideo: async (req, res) => {
    try {
      const { id } = req.params; // This is the FeedPost._id
      const userId = req.user.userId;

      const videoPost = await FeedPost.findById(id);

      if (!videoPost) {
        return res.status(404).json({ error: 'Video post not found' });
      }

      if (videoPost.type !== 'video') {
        return res.status(400).json({ error: 'This is not a video post' });
      }

      const isLiked = videoPost.likedBy.includes(userId);

      if (isLiked) {
        videoPost.likedBy.pull(userId);
        videoPost.likes = Math.max(0, videoPost.likes - 1); // Ensure likes don't go below 0
      } else {
        videoPost.likedBy.push(userId);
        videoPost.likes += 1;
      }

      await videoPost.save();
      res.json({
        message: 'Video like status updated',
        likes: videoPost.likes,
        isLiked: !isLiked
      });

    } catch (err) {
      console.error("Error liking video:", err);
      res.status(500).json({ error: "Server error" });
    }
  },
  trackView: async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      // Track in Redis
      const viewCount = await redisService.trackView('feedPost', id, userId);

      // Async update to DB
      if (viewCount !== null) {
        FeedPost.findByIdAndUpdate(id, { views: viewCount })
          .catch(err => console.error('Failed to update views in DB:', err));
      }

      res.json({ views: viewCount || 0 });
    } catch (err) {
      console.error("Error tracking view:", err);
      res.status(500).json({ error: 'Failed to track view' });
    }
  }
};

module.exports = feedPostController;