const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middlewares/auth'); // Assuming you have this middleware
const storyController = require('../controllers/storyController');

// Create a new story
router.post('/', authenticateUser, storyController.createStory);

// Get all stories
router.get('/', authenticateUser, storyController.getAllStories);

// Like/unlike a story
router.post('/:id/like', authenticateUser, storyController.likeStory);

// Mark a story as viewed
router.post('/:id/view', authenticateUser, storyController.viewStory);

// Vote on a poll story

// router.post('/:id/like', storyController.likeStory);
// router.post('/:id/view', storyController.viewStory);
router.post('/:id/vote',authenticateUser, storyController.votePollStory);

// Comments
router.post('/:id/comments', storyController.addComment);
router.get('/:id/comments', storyController.getComments);

// Analytics
router.get('/:id/viewers', storyController.getStoryViewers);
module.exports = router; 