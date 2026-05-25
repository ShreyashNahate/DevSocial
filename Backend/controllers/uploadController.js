const multer = require("multer");
const path = require("path");
const fs = require("fs");
const userModel = require("../models/User");
const feedPostModel = require("../models/FeedPost");
const codeClipModel = require("../models/CodeClip");
const cloudinary = require('../config/cloudinaryConfig');

const dir = "uploads/videos/";
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });



// Multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith("video/")) {
      cb(null, true);
    } else {
      cb(new Error("Only video files are allowed!"), false);
    }
  },
});

const imageStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    const imgDir = "uploads/images/";
    if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });
    cb(null, imgDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const imageUpload = multer({
  storage: imageStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB for images
  fileFilter: function (req, file, cb) {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"), false);
    }
  },
});

const uploadController = {
  upload, // Export multer for routes
  imageUpload,

  uploadVideo: async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No video file uploaded" });
      }

      const { id, title, description, tags, type, duration, thumbnailUrl } =
        req.body;

      // Validate required fields
      if (!title || !description || !type) {
        return res
          .status(400)
          .json({ error: "Title, description and type are required" });
      }

      // Check if this is a duplicate request
      if (req.duplicateChecked) {
        return res.status(400).json({ error: "Duplicate request detected" });
      }
      req.duplicateChecked = true;

      // Upload to Cloudinary
      const cloudResult = await cloudinary.uploader.upload(req.file.path, {
        resource_type: "video",
        folder: "user_videos",
        public_id: path.parse(req.file.filename).name,
      });

      // Delete local file
      fs.unlinkSync(req.file.path);

      // Prepare video data
      const videoData = {
        id,
        author: req.user.userId,
        title,
        description,
        tags: tags ? tags.split(",").map((tag) => tag.trim()) : [],
        videoUrl: cloudResult.secure_url,
        videoPath: cloudResult.public_id,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        duration: duration ? parseInt(duration) : null,
      };

      let savedVideo;

      // Validate duration based on type
      if (type === "codeClip") {
        if (videoData.duration > 60) {
          return res
            .status(400)
            .json({ error: "Code clips must be 60 seconds or less" });
        }
        savedVideo = await codeClipModel.create(videoData);
        await userModel.findByIdAndUpdate(req.user.userId, {
          $push: { codeClips: savedVideo._id },
        });
      } else if (type === "feedVideo") {
        if (videoData.duration <= 60) {
          return res
            .status(400)
            .json({ error: "Feed videos must be longer than 60 seconds" });
        }
        if (await feedPostModel.findOne({ id })) {
          return res.status(409).json({ error: "Duplicate ID detected" });
        }

        savedVideo = await feedPostModel.create({
          id: videoData.id,
          user: req.user.userId,
          type: "video",
          title: videoData.title,
          content: videoData.description,
          tags: videoData.tags,
          views: 0,
          video: {
            url: videoData.videoUrl,
            path: videoData.videoPath,
            duration: videoData.duration,
            fileSize: videoData.fileSize,
            fileName: videoData.fileName,
            thumbnailUrl:
              thumbnailUrl || cloudResult.secure_url.replace(/\.mp4$/, ".jpg"),
          },
        });
        await userModel.findByIdAndUpdate(req.user.userId, {
          $push: { feedPosts: savedVideo._id },
        });
      } else {
        return res.status(400).json({ error: "Invalid video type" });
      }

      const user = await userModel
        .findById(req.user.userId)
        .select("-password");

      return res.json({
        message: "Video uploaded successfully",
        video: savedVideo,
        user,
      });
    } catch (error) {
      console.error("Upload error:", error);
      return res
        .status(500)
        .json({ error: "Upload failed", details: error.message });
    }
  },
  uploadImage: async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file uploaded" });
      }

      // Upload to Cloudinary
      const cloudResult = await cloudinary.uploader.upload(req.file.path, {
        resource_type: "image",
        folder: "user_images",
        public_id: path.parse(req.file.filename).name,
      });
      
      // Delete local file
      fs.unlinkSync(req.file.path);

      res.json({
        message: "Image uploaded successfully",
        imageUrl: cloudResult.secure_url,
        publicId: cloudResult.public_id,
      });
    } catch (error) {
      console.error("Image upload error:", error);
      res
        .status(500)
        .json({ error: "Image upload failed", details: error.message });
    }
  },
};

module.exports = uploadController;
