const express = require('express');
const router = express.Router();
const uplaodController = require('../controllers/uploadController');
const { authenticateUser  } = require('../middlewares/auth');

router.post('/video', authenticateUser, uplaodController.upload.single('video'), uplaodController.uploadVideo);
router.post('/image', authenticateUser, uplaodController.imageUpload.single('image'), uplaodController.uploadImage); // Add this line
module.exports = router;