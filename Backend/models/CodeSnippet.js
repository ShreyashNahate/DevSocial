const mongoose = require('mongoose');

const CodeSnippetSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  title: String,
  description: String,
  code: String,
  language: String,
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced', 'expert'] },
  tags: [String],
  likes: { type: Number, default: 0 },
  bookmarks: { type: Number, default: 0 },
  forks: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  comments: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },

  // ✅ Reference to the user who created this snippet
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  bookmarkedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  forkedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
});

const CodeSnippet = mongoose.model('CodeSnippet', CodeSnippetSchema);
module.exports = CodeSnippet;