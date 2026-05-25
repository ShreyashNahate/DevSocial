// utils/syncFollowerCounts.js
const User = require('../models/User');

// Utility function to fix follower/following counts for all users
const syncAllFollowerCounts = async () => {
  try {
    console.log('Starting follower count sync...');
    
    const users = await User.find({}).populate('followers following');
    
    for (const user of users) {
      const followersCount = user.followers ? user.followers.length : 0;
      const followingCount = user.following ? user.following.length : 0;
      
      await User.findByIdAndUpdate(user._id, {
        systemFollowers: followersCount,
        systemFollowing: followingCount
      });
      
      console.log(`Updated counts for ${user.username}: Followers: ${followersCount}, Following: ${followingCount}`);
    }
    
    console.log('Follower count sync completed!');
  } catch (error) {
    console.error('Error syncing follower counts:', error);
  }
};

// Run this function once to fix existing data
// You can call this from a route or run it directly
module.exports = { syncAllFollowerCounts };

// Optional: Create a route to trigger this sync
// In your routes file, add:
/*
router.post('/sync-counts', auth, async (req, res) => {
  try {
    await syncAllFollowerCounts();
    res.json({ message: 'Counts synced successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
*/