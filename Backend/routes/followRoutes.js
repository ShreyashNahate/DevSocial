// routes/followRoutes.js
const express = require('express');
const router = express.Router();
const followController = require('../controllers/followController');
const { authenticateUser } = require('../middlewares/auth');  // Your auth middleware

// Follow/Unfollow routes
router.post('/follow/:targetUserId', authenticateUser, followController.followUser);
router.post('/unfollow/:targetUserId', authenticateUser, followController.unfollowUser);

// Check follow status
router.get('/status/:targetUserId', authenticateUser, followController.checkFollowStatus);

// Get followers and following lists
router.post('/sync-counts/:userId', followController.syncFollowerCounts);

router.get('/followers/:userId', followController.getFollowers);
router.get('/following/:userId', followController.getFollowing);

module.exports = router;