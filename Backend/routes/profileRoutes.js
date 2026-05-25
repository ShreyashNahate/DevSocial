const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { authenticateUser } = require('../middlewares/auth');

router.get('/:username', profileController.getProfileByUsername);
router.get('/code-clips/:userId', profileController.getCodeClipsByUserId);
router.get('/activities/:userId', profileController.getActivitiesByUserId);
router.get('/achievements/:userId', profileController.getAchievementsByUserId);
router.get('/feed-posts/:userId', profileController.getFeedPostsByUserId);

router.put('/',authenticateUser, profileController.putapiprofile);

router.post('/sync-github',authenticateUser, profileController.syncgithub);
router.post('/projects',authenticateUser, profileController.postproject);
router.post('/code-clips',authenticateUser, profileController.postcodeclips);
router.post('/activities',authenticateUser, profileController.postactivity);
router.post('/achievements', authenticateUser,profileController.postachievement);
router.post('/code-snippets',authenticateUser, profileController.postcodesnippets);
router.post('/feed-posts',authenticateUser, profileController.postfeedposts);

router.delete('/projects/:id',authenticateUser, profileController.deleteproject);
router.delete('/activities/:id',authenticateUser, profileController.deleteactivity);
router.delete('/achievements/:id',authenticateUser, profileController.deleteachievement);
router.delete('/code-clips/:id',authenticateUser, profileController.deletecodeclips);
router.delete('/code-snippets/:id',authenticateUser, profileController.deletecodesnippet);
router.delete('/feed-posts/:id',authenticateUser, profileController.deletefeedposts);

module.exports = router;