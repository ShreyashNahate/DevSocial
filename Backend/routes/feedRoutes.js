const express = require('express');
const router = express.Router();
const feedPostController = require('../controllers/feedPostController');
const { authenticateUser } = require('../middlewares/auth'); // Assuming your auth middleware exists

// Get all feed posts (excluding videos)
router.get('/', authenticateUser, feedPostController.getAllFeedPosts);

// Like/unlike a feed post
router.post('/:postId/like', authenticateUser, feedPostController.likeFeedPost);
router.get('/videos', authenticateUser, feedPostController.getAllFeedVideos);

// NEW: Like/Unlike a feed video
router.post('/videos/:id/like', authenticateUser, feedPostController.likeVideo);
router.post('/videos/:id/views', authenticateUser, feedPostController.trackView);

module.exports = router; 