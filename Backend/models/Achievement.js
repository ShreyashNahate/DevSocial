const mongoose = require('mongoose');

const AchievementSchema = new mongoose.Schema({
  id: String,
  title: String,
  description: String,
  earnedDate: String,
  color: String,
  isManual: Boolean,
  metadata: mongoose.Schema.Types.Mixed,
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

module.exports = mongoose.model('Achievement', AchievementSchema);
