const express = require('express');
const router = express.Router();
const userModel = require('../models/User');

router.get('/', async (req, res) => {
  try {
    const [userCount, usersWithFeedPosts, usersWithCodeClips, usersWithCodeSnippets] = await Promise.all([
      userModel.countDocuments(),
      
      // Count feedPosts by summing the array lengths across all users
      userModel.aggregate([
        { $project: { feedPostsCount: { $size: "$feedPosts" } } },
        { $group: { _id: null, total: { $sum: "$feedPostsCount" } } }
      ]),
      
      // Count codeClips by summing the array lengths across all users
      userModel.aggregate([
        { $project: { codeClipsCount: { $size: "$codeClips" } } },
        { $group: { _id: null, total: { $sum: "$codeClipsCount" } } }
      ]),
      
      // Count codeSnippets by summing the array lengths across all users
      userModel.aggregate([
        { $project: { codeSnippetsCount: { $size: "$codeSnippets" } } },
        { $group: { _id: null, total: { $sum: "$codeSnippetsCount" } } }
      ])
    ]);

    res.json({
      users: userCount,
      feedPosts: usersWithFeedPosts[0]?.total || 0,
      codeClips: usersWithCodeClips[0]?.total || 0,
      codeSnippets: usersWithCodeSnippets[0]?.total || 0
    });
  } catch (err) {
    console.error('Stats fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

module.exports = router;