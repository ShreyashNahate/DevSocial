const mongoose = require('mongoose');

const ActivitySchema = new mongoose.Schema({
  id: String,
  type: String,
  title: String,
  description: String,
  timestamp: String,
  metadata: mongoose.Schema.Types.Mixed,
  isManual: Boolean,
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

module.exports = mongoose.model('Activity', ActivitySchema);
