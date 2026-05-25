const express = require('express');
const router = express.Router();
const codeSnippetController = require('../controllers/codeSnippetController');
const { authenticateUser, optionalAuth } = require('../middlewares/auth');

// Get all snippets (requires auth)
router.get('/', authenticateUser, codeSnippetController.getAllSnippets);

// Like/unlike a snippet (requires auth)
router.patch('/:id/like', authenticateUser, codeSnippetController.likeSnippet);

// Get users who liked a snippet (with optional auth)
router.get('/:id/liked-by', authenticateUser, codeSnippetController.getLikedByUsers);

// Track view for a snippet (with optional auth)
router.post('/:id/views', authenticateUser, codeSnippetController.trackView);

// Bookmark a snippet (requires auth)
router.patch('/:id/bookmark', authenticateUser, codeSnippetController.bookmarkSnippet);

// Fork a snippet (requires auth)
router.post('/:id/fork', authenticateUser, codeSnippetController.forkSnippet);

module.exports = router;