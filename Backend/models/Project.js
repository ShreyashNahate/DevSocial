const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  id: String,
  name: String,
  description: String,
  language: String,
  stars: Number,
  forks: Number,
  lastUpdated: String,
  isPrivate: Boolean,
  liveUrl: String,
  technologies: [String],
  isManual: Boolean,
  githubUrl: String,

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

  module.exports =  mongoose.model('Project', ProjectSchema);
