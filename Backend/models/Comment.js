// models/Comment.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const CommentSchema = new Schema({
  contentType: { type: String, enum: ['article','video','code','story'], required: true },
  contentId: { type: String, required: true },

  author: {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },

  content: { type: String, required: true },
  parentId: { type: Schema.Types.ObjectId, ref: 'Comment', default: null },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date },
  isEdited: { type: Boolean, default: false },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
});

CommentSchema.virtual('replyCount').get(function() {
  return this.replies ? this.replies.length : 0;
});

// Automatically populate author details on find queries
CommentSchema.pre(/^find/, function(next) {
  this.populate('author.userId', 'name avatar username verified');
  next();
});

module.exports = mongoose.model('Comment', CommentSchema);
