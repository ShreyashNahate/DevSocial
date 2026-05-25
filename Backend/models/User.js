const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },

  bio: { type: String, default: "" },
  avatar: { type: String, default: "" },
  bannerImage: { type: String, default: "" },
  location: { type: String, default: "" },
  website: { type: String, default: "" },

  skills: [
    {
      name: { type: String, default: null },
      level: { type: String, default: null },
      color: { type: String, default: null },
    },
  ],

  socialHandles: {
    github: { type: String, default: null },
    leetcode: { type: String, default: null },
    geeksforgeeks: { type: String, default: null },
  },

  projects: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
    },
  ],
  activities: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Activity",
    },
  ],
  achievements: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Achievement",
    },
  ],
  codeSnippets: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CodeSnippet",
    },
  ],
  feedPosts: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeedPost",
    },
  ],
  codeClips: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CodeClip",
    },
  ],
  stories: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Story",
    },
  ],
  githubData: {
    lastFetched: { type: Date, default: null },
    repos: { type: [mongoose.Schema.Types.Mixed], default: [] },
    events: { type: [mongoose.Schema.Types.Mixed], default: [] },
    user: { type: mongoose.Schema.Types.Mixed, default: null },
  },

  stats: {
    followers: { type: Number, default: 0 },
    following: { type: Number, default: 0 },
    repos: { type: Number, default: 0 },
    stars: { type: Number, default: 0 },
    contributions: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
  },

  // Add these fields to your existing User schema
  followers: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  following: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  systemFollowers: {
    type: Number,
    default: 0,
  },
  systemFollowing: {
    type: Number,
    default: 0,
  },

  resetPasswordToken: { type: String, default: null },
  resetPasswordExpires: { type: Date, default: null },

  role: { type: String, enum: ["user", "admin"], default: "user" },
  preferences: {
    theme: { type: String, default: "light" },
    language: { type: String, default: "en" },
  },

  notifications: {
    email: {
      followers: { type: Boolean, default: true },
      likes: { type: Boolean, default: true },
      comments: { type: Boolean, default: true },
      mentions: { type: Boolean, default: true }
    },
    push: {
      followers: { type: Boolean, default: true },
      likes: { type: Boolean, default: true },
      comments: { type: Boolean, default: true },
      mentions: { type: Boolean, default: true }
    }
  },
  lastNotificationRead: {
    type: Date,
    default: Date.now
  },

  dateJoined: { type: Date, default: Date.now },
});

// Password hashing middleware
// UserSchema.pre('save', async function(next) {
//   if (!this.isModified('password')) return next();
//   this.password = await bcrypt.hash(this.password, 12);
//   next();
// });
UserSchema.virtual('followersCount').get(function() {
  return this.followers ? this.followers.length : 0;
});

// Virtual for following count
UserSchema.virtual('followingCount').get(function() {
  return this.following ? this.following.length : 0;
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

UserSchema.statics.createUser = async function (
  name,
  email,
  username,
  password
) {
  try {
    const user = new this({ name, email, username, password });
    await user.save();
    return user;
  } catch (error) {
    throw error;
  }
};

UserSchema.statics.getUserByEmail = async function (email) {
  try {
    const user = await this.findOne({ email });
    return user;
  } catch (error) {
    throw error;
  }
};

UserSchema.index({ username: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ followers: 1 });
UserSchema.index({ following: 1 });



// Add this middleware to your User schema (models/User.js)
// Add after your existing schema definition but before module.exports

// Middleware to handle user deletion and clean up follower/following relationships
UserSchema.pre('findOneAndDelete', async function(next) {
  try {
    const userId = this.getQuery()._id;
    
    // Remove this user from all followers' following lists
    await mongoose.model('User').updateMany(
      { following: userId },
      { 
        $pull: { following: userId },
        $inc: { systemFollowing: -1 }
      }
    );
    
    // Remove this user from all following users' followers lists
    await mongoose.model('User').updateMany(
      { followers: userId },
      { 
        $pull: { followers: userId },
        $inc: { systemFollowers: -1 }
      }
    );
    
    next();
  } catch (error) {
    next(error);
  }
});

UserSchema.pre('deleteOne', async function(next) {
  try {
    const userId = this.getQuery()._id;
    
    // Remove this user from all followers' following lists
    await mongoose.model('User').updateMany(
      { following: userId },
      { 
        $pull: { following: userId },
        $inc: { systemFollowing: -1 }
      }
    );
    
    // Remove this user from all following users' followers lists
    await mongoose.model('User').updateMany(
      { followers: userId },
      { 
        $pull: { followers: userId },
        $inc: { systemFollowers: -1 }
      }
    );
    
    next();
  } catch (error) {
    next(error);
  }
});

// Middleware to initialize systemFollowers and systemFollowing counts
UserSchema.pre('save', async function(next) {
  if (this.isNew) {
    this.systemFollowers = 0;
    this.systemFollowing = 0;
  }
  next();
});

// Method to sync counts (can be called manually if needed)
UserSchema.methods.syncCounts = async function() {
  this.systemFollowers = this.followers ? this.followers.length : 0;
  this.systemFollowing = this.following ? this.following.length : 0;
  return this.save();
};

module.exports = mongoose.model("User", UserSchema);
