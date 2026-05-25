const userModel = require('../models/User');
const feedPostModel = require('../models/FeedPost');
const codeClipModel = require('../models/CodeClip');
const codeSnippetModel = require('../models/CodeSnippet');

const searchController = {
  search: async (req, res) => {
    try {
      const { query = '', type = 'all', language = 'all', sortBy = 'date' } = req.query;
      const results = [];

      // ─────────────────────────────
      // 1. Search Users
      // ─────────────────────────────
      if (type === 'all' || type === 'user') {
        const users = await userModel.find({
          $or: [
            { name: { $regex: query, $options: 'i' } },
            { bio: { $regex: query, $options: 'i' } },
            { username: { $regex: query, $options: 'i' } }
          ]
        });

        users.forEach(user => results.push({
          id: user._id,
          type: 'user',
          title: user.name,
          description: user.bio || '',
          location: user.location,
          metadata: {
            date: user.dateJoined,
            tags: user.skills?.map(skill => skill.name) || []
          },
          thumbnail: user.avatar,
          url: `/profile/${user.username}`
        }));
      }

      // ─────────────────────────────
      // 2. Search Feed Videos
      // ─────────────────────────────
      if (type === 'all' || type === 'video') {
        const videos = await feedPostModel.find({
          type: 'video',
          $or: [
            { title: { $regex: query, $options: 'i' } },
            { description: { $regex: query, $options: 'i' } }
          ]
        }).populate('author', 'name username avatar');

        videos.forEach(post => results.push({
          id: post._id,
          type: 'video',
          title: post.title,
          description: post.description,
          author: {
            name: post.author.name,
            avatar: post.author.avatar,
            handle: post.author.username
          },
          metadata: {
            date: post.createdAt,
            views: post.views || 0,
            likes: post.likes || 0,
            comments: post.comments || 0,
            tags: post.tags || []
          },
          thumbnail: post.thumbnail,
          url: `/feed/videos/${post._id}`
        }));
      }

      // ─────────────────────────────
      // 3. Search Code Clips
      // ─────────────────────────────
      if (type === 'all' || type === 'clips') {
        const codeClips = await codeClipModel.find({
          $or: [
            { title: { $regex: query, $options: 'i' } },
            { description: { $regex: query, $options: 'i' } }
          ]
        }).populate('author', 'name username avatar');

        codeClips.forEach(clip => results.push({
          id: clip._id,
          type: 'clips',
          title: clip.title,
          description: clip.description,
          author: {
            name: clip.author.name,
            avatar: clip.author.avatar,
            handle: clip.author.username
          },
          metadata: {
            date: clip.createdAt,
            language: clip.language,
            tags: clip.tags || []
          },
          url: `/clips/${clip._id}`
        }));
      }

      // ─────────────────────────────
      // 4. Search Code Snippets
      // ─────────────────────────────
      if (type === 'all' || type === 'code') {
        const codeSnippets = await codeSnippetModel.find({
          $or: [
            { title: { $regex: query, $options: 'i' } },
            { description: { $regex: query, $options: 'i' } }
          ]
        }).populate('author', 'name username avatar');

        codeSnippets.forEach(snippet => results.push({
          id: snippet._id,
          type: 'code',
          title: snippet.title,
          description: snippet.description,
          author: {
            name: snippet.author.name,
            avatar: snippet.author.avatar,
            handle: snippet.author.username
          },
          metadata: {
            date: snippet.createdAt,
            language: snippet.language,
            tags: snippet.tags || []
          },
          url: `/feed/posts/${snippet._id}`,
        }));
      }

      // ─────────────────────────────
      // 5. Filter by Language (case insensitive)
      // ─────────────────────────────
      const filtered = results.filter(r =>
        language === 'all' ||
        (r.metadata.language && r.metadata.language.toLowerCase() === language.toLowerCase()) ||
        (r.metadata.tags && r.metadata.tags.some(tag =>
          tag.toLowerCase().includes(language.toLowerCase())
        ))
      );

      // ─────────────────────────────
      // 6. Sort by Date, Popularity or Relevance
      // ─────────────────────────────
      filtered.sort((a, b) => {
        if (sortBy === 'popularity') {
          return (b.metadata.views || 0) - (a.metadata.views || 0);
        } else if (sortBy === 'relevance') {
          const aScore = a.title?.toLowerCase() === query.toLowerCase() ? 1 : 0;
          const bScore = b.title?.toLowerCase() === query.toLowerCase() ? 1 : 0;
          return bScore - aScore;
        } else {
          return new Date(b.metadata.date) - new Date(a.metadata.date);
        }
      });

      res.json({ total: filtered.length, results: filtered });

    } catch (error) {
      console.error('❌ Search Error:', error.message);
      res.status(500).json({ error: 'Search failed' });
    }
  }
};

module.exports = searchController;
