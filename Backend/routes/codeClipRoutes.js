const express = require('express');
const router = express.Router();
const codeClipController = require('../controllers/codeClipController');
const { authenticateUser, optionalAuth } = require('../middlewares/auth');

// Get all code clips (with optional auth for personalized data)
router.get('/', authenticateUser, codeClipController.getAllClips);

// Get single clip by ID (with optional auth)
router.get('/:id', authenticateUser, codeClipController.getClipById);

// Like/unlike a clip (requires auth)
router.patch('/:id/likes', authenticateUser, codeClipController.likeClip);

// Get users who liked a clip (with optional auth)
router.get('/:id/liked-by', authenticateUser, codeClipController.getLikedByUsers);

// Track view for a clip (with optional auth for deduplication)
router.post('/:id/views', authenticateUser, codeClipController.trackView);

module.exports = router;