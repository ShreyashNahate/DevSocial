const mongoose = require('mongoose');

const CodeClipSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  title:{type: String , default: ''},
  description: {type: String , default: ''},
  videoUrl: {type: String , default: ''},
  duration: { type: Number, default: 0 },
  tags: [String],
  likes: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: { type: Number, default: 0 },
  shares: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

module.exports = mongoose.model('CodeClip', CodeClipSchema);
