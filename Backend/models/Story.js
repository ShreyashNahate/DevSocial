// models/Story.js - Fix the poll structure
const mongoose = require('mongoose');
const { Schema } = mongoose;

const StorySchema = new Schema({
  id: { type: String, unique: true, required: true },
  title: { type: String, required: true, trim: true },
  content: { type: String, default: '' },
  type: { 
    type: String, 
    enum: ['text', 'code', 'poll', 'image'], 
    required: true 
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  thumbnail: { type: String, default: '' },
  
  // Code specific fields
  code: {
    language: { type: String },
    content: { type: String }
  },
  
  // Poll specific fields - FIXED STRUCTURE
  poll: {
    question: { type: String },
    options: [{
      text: { type: String, required: true },
      votes: { type: Number, default: 0 }
    }],
    totalVotes: { type: Number, default: 0 },
    votedBy: [{ 
      type: Schema.Types.ObjectId, 
      ref: 'User' 
    }] // This was missing or incorrectly defined
  },

  // Image specific field
  imageUrl: { type: String },
  
  // Engagement metrics
  likes: { type: Number, default: 0 },
  likedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  
  comments: { type: Number, default: 0 },
  commentsList: [{ 
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  }],
  
  views: { type: Number, default: 0 },
  viewedBy: [{ 
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    viewedAt: { type: Date, default: Date.now }
  }],
  
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date }
});

// Pre-save hook to ensure poll structure is correct
StorySchema.pre('save', function(next) {
  // Ensure poll.votedBy exists and is an array
  if (this.type === 'poll' && this.poll) {
    if (!this.poll.votedBy) {
      this.poll.votedBy = [];
    }
    if (!Array.isArray(this.poll.votedBy)) {
      this.poll.votedBy = [];
    }
  }
  
  if (!this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  }
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Story', StorySchema);