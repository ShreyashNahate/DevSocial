const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');

router.get('/topheadlines', newsController.topheadlines);
router.get('/newsData', newsController.newsData);

module.exports = router;