const axios = require("axios");
const userModel = require("../models/User");
const Project = require("../models/Project");
const Activity = require("../models/Activity");
const FeedPost = require("../models/FeedPost");
const CodeClip = require("../models/CodeClip");
const Achievement = require("../models/Achievement");
const mongoose = require("mongoose");
const CodeSnippet = require("../models/CodeSnippet");
const cloudinary = require('../config/cloudinaryConfig'); // Adjust path as needed
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

require("dotenv").config();

const uploadFields = upload.fields([
  { name: 'avatar', maxCount: 1 },
  { name: 'bannerImage', maxCount: 1 },
]);

const syncUserData = async (id) => {
  try {
    const userId = id || '68789fd4c92725e62abf29f6';
    
    // Get all CodeClips created by this user
    const allCodeClips = await CodeClip.find({ author: userId }).select('_id');
    const codeClipIds = allCodeClips.map(clip => clip._id);
    
    // Get all FeedPosts created by this user
    const allFeedPosts = await FeedPost.find({ user: userId }).select('_id');
    const feedPostIds = allFeedPosts.map(post => post._id);
    
    // Update user with ALL their content
    await userModel.findByIdAndUpdate(userId, {
      codeClips: codeClipIds,
      feedPosts: feedPostIds
    });
    
    console.log(`Synced ${codeClipIds.length} CodeClips and ${feedPostIds.length} FeedPosts`);
  } catch (error) {
    console.error('Error syncing user data:', error);
  }
};

// Helper functions first
const getEventDescription = (event) => {
  switch (event.type) {
    case "PushEvent":
      return `Pushed ${event.payload.commits?.length || 0} commits`;
    case "CreateEvent":
      return `Created ${event.payload.ref_type} ${event.payload.ref || ""}`;
    case "ForkEvent":
      return `Forked repository`;
    case "WatchEvent":
      return `Starred repository`;
    case "IssuesEvent":
      return `${event.payload.action} issue: ${event.payload.issue?.title}`;
    case "PullRequestEvent":
      return `${event.payload.action} pull request: ${event.payload.pull_request?.title}`;
    default:
      return `${event.type} activity`;
  }
};

const generateGitHubAchievements = (githubData) => {
  const achievements = [];
  const totalStars = githubData.repos.reduce(
    (sum, repo) => sum + repo.stargazers_count,
    0
  );
  const totalForks = githubData.repos.reduce(
    (sum, repo) => sum + repo.forks_count,
    0
  );

  if (githubData.user.public_repos >= 100) {
    achievements.push({
      id: `github-repos-${Date.now()}`,
      title: "Repository Creator",
      description: `Created ${githubData.user.public_repos} public repositories`,
      earnedDate: new Date().toLocaleDateString(),
      color: "bg-blue-500",
      isManual: false,
      metadata: { type: "github", repos: githubData.user.public_repos },
    });
  }

  if (totalStars >= 10) {
    achievements.push({
      id: `github-stars-${Date.now()}`,
      title: "Star Collector",
      description: `Earned ${totalStars} stars across repositories`,
      earnedDate: new Date().toLocaleDateString(),
      color: "bg-yellow-500",
      isManual: false,
      metadata: { type: "github", stars: totalStars },
    });
  }

  if (githubData.user.followers >= 50) {
    achievements.push({
      id: `github-followers-${Date.now()}`,
      title: "Community Builder",
      description: `Gained ${githubData.user.followers} followers`,
      earnedDate: new Date().toLocaleDateString(),
      color: "bg-green-500",
      isManual: false,
      metadata: { type: "github", followers: githubData.user.followers },
    });
  }

  return achievements;
};

// Define all controller methods inside an object
const profileController = {

getProfileByUsername : async (req, res) => {
  try {
    const { username } = req.params;
    
    // Get user without population first
    let user = await userModel
      .findOne({ username })
      .select("-password -email -createdAt -updatedAt -refreshToken");
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    // Check if CodeClips exist in database
    if (user.codeClips && user.codeClips.length > 0) {
      const foundCodeClips = await CodeClip.find({ _id: { $in: user.codeClips } });
      console.log("Found CodeClips in DB:", foundCodeClips.length);
      console.log("CodeClips found:", foundCodeClips.map(c => ({ id: c._id, title: c.title })));
    } else {
      console.log("No CodeClips in user array");
    }

    // Check if FeedPosts exist in database
    if (user.feedPosts && user.feedPosts.length > 0) {
      const foundFeedPosts = await FeedPost.find({ _id: { $in: user.feedPosts } });
      console.log("Found FeedPosts in DB:", foundFeedPosts.length);
      console.log("FeedPosts found:", foundFeedPosts.map(f => ({ id: f._id, content: f.content })));
    } else {
      console.log("No FeedPosts in user array");
    }

    syncUserData(user._id);
    // Also check if there are CodeClips/FeedPosts created by this user
    const userCodeClips = await CodeClip.find({ author: user._id });
    const userFeedPosts = await FeedPost.find({ user: user._id });
  
    // Now do the population
    user = await user.populate('projects');
    user = await user.populate({
      path: 'codeSnippets',
      populate: { path: 'author', select: 'name avatar username' }
    });
    
    user = await user.populate({
      path: 'codeClips',
      populate: { path: 'author', select: 'name avatar username' }
    });
    
    user = await user.populate({
      path: 'feedPosts',
      populate: { path: 'user', select: 'name avatar username' }
    });
    
    user = await user.populate('activities');
    user = await user.populate('achievements');
    const followersCount = user.followers ? user.followers.length : 0;
    const followingCount = user.following ? user.following.length : 0;
    await userModel.findByIdAndUpdate(user._id, {
      systemFollowers: followersCount,
      systemFollowing: followingCount
    });
    
    const userData = {
      ...user.toObject(),
      systemFollowers: followersCount,
      systemFollowing: followingCount
    };

    res.json(userData);
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ error: "Server error" });
  }
},

 // In your putapiprofile controller:
putapiprofile: async (req, res) => {
  try {
    const { userId } = req.user;
    const updates = req.body;

      delete updates.followers;
      delete updates.following;
      delete updates.systemFollowers;
      delete updates.systemFollowing;

    // Remove any base64 image data if it somehow comes through
    if (updates.avatar && updates.avatar.startsWith('data:')) {
      delete updates.avatar;
    }
    if (updates.bannerImage && updates.bannerImage.startsWith('data:')) {
      delete updates.bannerImage;
    }

    const user = await userModel.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) return res.status(404).json({ error: "User not found" });

    const followersCount = user.followers ? user.followers.length : 0;
      const followingCount = user.following ? user.following.length : 0;

      // Update counts
      await userModel.findByIdAndUpdate(userId, {
        systemFollowers: followersCount,
        systemFollowing: followingCount
      });
      const userData = {
        ...user.toObject(),
        systemFollowers: followersCount,
        systemFollowing: followingCount
      };

      res.json(userData);
  } catch (error) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ error: error.message });
  }
},
  //start

  getActivitiesByUserId: async (req, res) => {
    try {
      const userId = req.params.userId;
      const user = await userModel.findById(userId).select("activities");
      if (!user) return res.status(404).json({ error: "User not found" });

      res.json(user.activities || []);
    } catch (err) {
      console.error("Error fetching activities:", err);
      res.status(500).json({ error: "Server error" });
    }
  },

  getAchievementsByUserId: async (req, res) => {
    try {
      const userId = req.params.userId;
      const user = await userModel.findById(userId).select("achievements");
      if (!user) return res.status(404).json({ error: "User not found" });

      res.json(user.achievements || []);
    } catch (err) {
      console.error("Error fetching achievements:", err);
      res.status(500).json({ error: "Server error" });
    }
  },

  getCodeSnippetsByUserId: async (req, res) => {
    try {
      const userId = req.params.userId;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const snippets = await CodeSnippet.find({ user: userId }).populate(
        "user",
        "name username avatar"
      );
      res.json(snippets);
    } catch (err) {
      console.error("Error fetching code snippets:", err);
      res.status(500).json({ error: "Server error" });
    }
  },

  getFeedPostsByUserId: async (req, res) => {
    try {
      const userId = req.params.userId;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const posts = await FeedPost.find({ user: userId }).populate(
        "user",
        "name username avatar"
      );
      res.json(posts);
    } catch (err) {
      console.error("Error fetching feed posts:", err);
      res.status(500).json({ error: "Server error" });
    }
  },
  getCodeClipsByUserId: async (req, res) => {
    try {
      const userId = req.params.userId;

      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const clips = await CodeClip.find({ user: userId }).populate(
        "user",
        "name username avatar"
      ); // don't use .lean() if you want toObject()

      // ✅ Now this is safe — only if you didn't use .lean()
      // const processedClips = clips.map(clip => ({
      //   ...clip.toObject(), // remove this line if you used .lean()
      //   isShort: clip.duration <= 60
      // }));

      res.json(clips);
    } catch (err) {
      console.error("Failed to fetch code clips:", err);
      res.status(500).json({ error: "Server error" });
    }
  },

  //end

  syncgithub: async (req, res) => {
    try {
      const user = await userModel
        .findById(req.user.userId)
        .populate("projects")
        .populate("activities")
        .populate("achievements")
        .populate("codeSnippets")
        .select(
          "socialHandles githubData projects activities achievements codeSnippets"
        );

      // console.log(req.user.userId);
      if (!user || !user.socialHandles?.github) {
        return res.status(400).json({ error: "GitHub username not set" });
      }

      // console.log(user);

      const githubData = await profileController.fetchGitHubData(
        user.socialHandles.github
      );

      const githubProjects = githubData.repos.map((repo) => ({
        id: `github-${repo.id}`,
        name: repo.name || null,
        description: repo.description || "No description available",
        language: repo.language || "Unknown",
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
        lastUpdated: new Date(repo.updated_at).toISOString(),
        isPrivate: repo.private || false,
        liveUrl: repo.homepage || null,
        technologies: repo.topics || [],
        isManual: false,
        githubUrl: repo.html_url || null,

        user: user._id,
      }));

      const githubActivities = githubData.events.slice(0, 10).map((event) => ({
        id: `github-${event.id}`,
        type: event.type.toLowerCase().replace("event", "") || null,
        title: `${event.type.replace("Event", "")} on ${event.repo.name}`,
        description: getEventDescription(event) || null,
        timestamp: new Date(event.created_at).toISOString(),
        metadata: {
          githubEvent: true,
          repo: event.repo.name,
        },
        isManual: false,
        user: user._id,
      }));

      const githubAchievements = generateGitHubAchievements(githubData).map(
        (ach) => ({
          id: `github-ach-${
            ach.title?.toLowerCase().replace(/\s+/g, "-") || "unknown"
          }`,
          title: ach.title || null,
          description: ach.description || null,
          earnedDate: ach.earnedDate || new Date().toISOString(),
          color: ach.color || "#cccccc",
          isManual: false,
          metadata: ach.metadata || null,
          user: user._id,
        })
      );

      // Filter out duplicates (already existing GitHub entries)
      const existingProjectIds = user.projects.map((p) => p.id);
      const newProjects = githubProjects.filter(
        (p) => !existingProjectIds.includes(p.id)
      );

      const existingActivityIds = user.activities.map((a) => a.id);
      const newActivities = githubActivities.filter(
        (a) => !existingActivityIds.includes(a.id)
      );

      const existingAchievementIds = user.achievements.map((a) => a.id);
      const newAchievements = githubAchievements.filter(
        (a) => !existingAchievementIds.includes(a.id)
      );

      // Update user with new data
      user.githubData = {
        lastFetched: new Date(),
        repos: githubData.repos,
        events: githubData.events,
        user: githubData.user,
      };

      // Calculate total stars from repos
      const totalStars = githubData.repos.reduce(
        (sum, repo) => sum + (repo.stargazers_count || 0),
        0
      );

      if (!user.stats) user.stats = {};
      // OPTIONAL: You can manually add contribution/streak with dummy values or from another API
      const contributionCount = githubData.user.public_contributions || 0; // replace with actual if using GraphQL
      const currentStreak = githubData.user.streak || 0; // replace with actual logic/API

      user.stats.repos = githubData.user.public_repos || 0;
      user.stats.followers = githubData.user.followers || 0;
      user.stats.following = githubData.user.following || 0;
      user.stats.stars = totalStars;
      user.stats.contributions = contributionCount;
      user.stats.streak = currentStreak;

      const savedProjects = await Project.insertMany(newProjects);
      user.projects.push(...savedProjects.map((p) => p._id));

      const savedActivities = await Activity.insertMany(newActivities);
      user.activities.push(...savedActivities.map((a) => a._id));

      const savedAchievements = await Achievement.insertMany(newAchievements);
      user.achievements.push(...savedAchievements.map((a) => a._id));

      await user.save();

      const updatedUser = await userModel
        .findById(user._id)
        .populate("projects")
        .populate("activities")
        .populate("achievements")
        .populate("codeSnippets");

      res.json({
        message: "GitHub data synced successfully",
        user: updatedUser,
        synced: {
          projects: newProjects.length,
          activities: newActivities.length,
          achievements: newAchievements.length,
        },
      });
    } catch (error) {
      console.error("🔥 Sync GitHub Error Stack:", error.stack);
      console.error("🔥 Sync GitHub Error Full:", error);
      return res.status(500).json({
        error: error.message || "Internal Server Error",
        stack: error.stack,
      });
    }
  },

  fetchGitHubData: async (username) => {
    try {
      const headers = {};
      if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `token ${process.env.GITHUB_TOKEN}`;
      }
      // console.log(headers);

      const [userResponse, reposResponse, eventsResponse] = await Promise.all([
        axios.get(`https://api.github.com/users/${username}`, { headers }),
        axios.get(
          `https://api.github.com/users/${username}/repos?sort=updated&per_page=10`,
          { headers }
        ),
        axios.get(
          `https://api.github.com/users/${username}/events/public?per_page=10`,
          { headers }
        ),
      ]);

      // console.log(userResponse,reposResponse);

      return {
        user: userResponse.data,
        repos: reposResponse.data,
        events: eventsResponse.data,
      };
    } catch (error) {
      console.error("GitHub API Error:", error.response?.data || error.message);
      throw new Error("Failed to fetch GitHub data");
    }
  },

  postproject: async (req, res) => {
    try {
      const projectData = {
        ...req.body,
        id: `manual-${Date.now()}`,
        isManual: true,
        user: req.user.userId, // ✅ link project to the logged-in user
      };

      const newProject = await Project.create(projectData);

      // Optional: push to user's projects array for quick access
      const user = await userModel
        .findByIdAndUpdate(
          req.user.userId,
          { $push: { projects: newProject._id } },
          { new: true }
        )
        .select("-password");

      res.json({
        message: "Project added successfully",
        project: newProject,
        user,
      });
    } catch (error) {
      console.error("PostProject Error:", error);
      res.status(500).json({ error: error.message });
    }
  },

  postactivity: async (req, res) => {
    try {
      const activity = {
        ...req.body,
        id: `manual-${Date.now()}`,
        isManual: true,
        timestamp: new Date().toLocaleDateString(),
        user: req.user.userId,
      };
      const newActivity = await Activity.create(activity);

      const user = await userModel
        .findByIdAndUpdate(
          req.user.userId,
          { $push: { activities: newActivity._id } },
          { new: true }
        )
        .select("-password");
      res.json({ message: "Activity added successfully", activity, user });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  postachievement: async (req, res) => {
    try {
      const achievement = {
        ...req.body,
        id: `manual-${Date.now()}`,
        isManual: true,
        earnedDate: new Date().toLocaleDateString(),
        user: req.user.userId,
      };
      const newAchievement = await Achievement.create(achievement);
      const user = await userModel
        .findByIdAndUpdate(
          req.user.userId,
          { $push: { achievements: newAchievement._id } },
          { new: true }
        )
        .select("-password");
      res.json({
        message: "Achievement added successfully",
        achievement,
        user,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  postcodeclips: async (req, res) => {
    try {
      const codeClipData = {
        ...req.body,
        id: req.body.id ||`clip-${Date.now()}`,
        createdAt: new Date(),
        author: req.user.userId, // ✅ Don't forget this!
      };

      const newCodeClip = await CodeClip.create(codeClipData); // ✅ Create in DB
      syncUserData(newCodeClip._id);
      const user = await userModel
        .findByIdAndUpdate(
          req.user.userId,
          { $push: { codeClips: newCodeClip._id } }, // ✅ Push only ID
          { new: true }
        )
        .select("-password");

      res.json({
        message: "Code clip added successfully",
        codeClip: newCodeClip,
        user,
      });
    } catch (error) {
      console.error("PostCodeClip Error:", error);
      res.status(500).json({ error: error.message });
    }
  },

  postcodesnippets: async (req, res) => {
    try {
      const codeSnippetData = {
        ...req.body,
        id: `snippet-${Date.now()}`,
        createdAt: new Date(),
        author: req.user.userId, // ✅ important field
      };

      const newCodeSnippet = await CodeSnippet.create(codeSnippetData); // ✅ Step 1

      const user = await userModel
        .findByIdAndUpdate(
          req.user.userId,
          { $push: { codeSnippets: newCodeSnippet._id } }, // ✅ Step 2
          { new: true }
        )
        .select("-password");

      res.json({
        message: "Code snippet added successfully",
        codeSnippet: newCodeSnippet,
        user,
      });
    } catch (error) {
      console.error("PostCodeSnippet Error:", error);
      res.status(500).json({ error: error.message });
    }
  },

  postfeedposts: async (req, res) => {
    try {
      const feedPostData = {
        ...req.body,
        id: req.body.id || `post-${Date.now()}`,
        createdAt: new Date(),
        user: req.user.userId, // ✅ Must include this
      };
      // console.log(feedPostData);
    
      const newFeedPost = await FeedPost.create(feedPostData); // ✅ Save in DB
      syncUserData(newFeedPost._id);
      const user = await userModel
        .findByIdAndUpdate(
          req.user.userId,
          { $push: { feedPosts: newFeedPost._id } }, // ✅ Push only the ObjectId
          { new: true }
        )
        .select("-password");

      res.json({
        message: "Feed post added successfully",
        feedPost: newFeedPost,
        user,
      });
    } catch (error) {
      console.error("PostFeedPost Error:", error);
      res.status(500).json({ error: error.message });
    }
  },
  deletefeedposts: async (req, res) => {
    try {
      const deleted = await FeedPost.findOneAndDelete({
        id: req.params.id,
        user: req.user.userId,
      });
      if (!deleted)
        return res.status(404).json({ error: "Feed post not found" });

      await userModel.findByIdAndUpdate(req.user.userId, {
        $pull: { feedPosts: deleted._id },
      });

      res.json({ message: "Feed post deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  deletecodeclips: async (req, res) => {
    try {
      const deleted = await CodeClip.findOneAndDelete({
        id: req.params.id,
        user: req.user.userId,
      });
      if (!deleted)
        return res.status(404).json({ error: "Code clip not found" });

      await userModel.findByIdAndUpdate(req.user.userId, {
        $pull: { codeClips: deleted._id },
      });

      res.json({ message: "Code clip deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  deletecodesnippet: async (req, res) => {
    try {
      const deleted = await CodeSnippet.findOneAndDelete({
        id: req.params.id,
        author: req.user.userId,
      });
      if (!deleted)
        return res.status(404).json({ error: "Code snippet not found" });

      await userModel.findByIdAndUpdate(req.user.userId, {
        $pull: { codeSnippets: deleted._id },
      });

      res.json({ message: "Code snippet deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  deleteproject: async (req, res) => {
    try {
      const deleted = await Project.findOneAndDelete({ id: req.params.id });
      if (!deleted) return res.status(404).json({ error: "Project not found" });

      await userModel.findByIdAndUpdate(req.user.userId, {
        $pull: { projects: deleted._id },
      });

      res.json({ message: "Project deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  deleteactivity: async (req, res) => {
    try {
      const deleted = await Activity.findOneAndDelete({
        id: req.params.id,
        user: req.user.userId,
      });
      if (!deleted)
        return res.status(404).json({ error: "Activity not found" });

      await userModel.findByIdAndUpdate(req.user.userId, {
        $pull: { activities: deleted._id },
      });

      res.json({ message: "Activity deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  deleteachievement: async (req, res) => {
    try {
      const deleted = await Achievement.findOneAndDelete({
        id: req.params.id,
        user: req.user.userId,
      });
      if (!deleted)
        return res.status(404).json({ error: "Achievement not found" });

      await userModel.findByIdAndUpdate(req.user.userId, {
        $pull: { achievements: deleted._id },
      });

      res.json({ message: "Achievement deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
};

module.exports = profileController;
