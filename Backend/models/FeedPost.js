const mongoose = require('mongoose');

const FeedPostSchema = new mongoose.Schema({
  id: { type: String, unique: true , required:true},
  type: { type: String, enum: ['text', 'image', 'code', 'link', 'video'] },
  content: {type: String , default: ''},
  title: {type: String , default: ''},
  code: {
    language: {type: String , default: ''},
    content: {type: String , default: ''},
  },
  images: [String],
  link: {
    url: {type: String , default: ''},
    title: {type: String , default: ''},
    description: {type: String , default: ''},
    thumbnail: {type: String , default: ''},
  },
  video: {
    url: {type: String , default: ''},
    path: {type: String , default: ''},
    duration: {type: Number , default: ''},
    fileSize: {type: Number , default: ''},
    fileName: {type: String , default: ''},
    thumbnailUrl: {type: String , default: ''},
  },
  tags: [String],
  likes: { type: Number, default: 0 },
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: { type: Number, default: 0 },
  shares: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

// FeedPostSchema.index({ user: 1, "video.fileName": 1 }, { unique: true });
module.exports = mongoose.model('FeedPost', FeedPostSchema);
