const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middlewares/auth');
const commentController = require('../controllers/commentController');

router.get('/:contentType/:contentId', authenticateUser, commentController.getComments);
router.post('/:contentType/:contentId', authenticateUser, commentController.postComments);
router.patch('/:commentId/like', authenticateUser, commentController.patchComments);
router.put('/:commentId', authenticateUser, commentController.updateComment);
router.delete('/:commentId', authenticateUser, commentController.deleteComment);
router.get('/:commentId/replies', authenticateUser, commentController.getReplies);

module.exports = router;