const redis = require('redis');
const { createClient } = require('redis');


class RedisService {
  constructor() {
    this.client = null;
    this.pubClient = null;
    this.subClient = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      // Create main Redis client
      this.client = createClient({
        username: 'default',
        password: 'iMdau7HCFaJ4mhPF7yT6TTITtIAheC4t',
        socket: {
          host: 'redis-14766.c264.ap-south-1-1.ec2.redns.redis-cloud.com',
          port: 14766,
          reconnectStrategy: (retries) => {
            if (retries > 10) {
              console.error('Redis max reconnection attempts reached');
              return new Error('Max reconnection attempts reached');
            }
            return Math.min(retries * 100, 3000);
          }
        }
      });

      // Create pub/sub clients
      this.pubClient = this.client.duplicate();
      this.subClient = this.client.duplicate();

      // Handle errors globally
      this.client.on('error', (err) => console.error('Redis Client Error:', err));
      this.pubClient.on('error', (err) => console.error('Redis Pub Error:', err));
      this.subClient.on('error', (err) => console.error('Redis Sub Error:', err));

      // Connect all clients
      await this.client.connect();
      await this.pubClient.connect();
      await this.subClient.connect();

      this.isConnected = true;
      console.log('✅ Redis connected successfully to Redis Cloud');
    } catch (err) {
      console.error('❌ Redis connection failed:', err);
    }
  }

  // ==================== CACHE HELPERS ====================

  /**
   * Get cached data
   */
  async get(key) {
    try {
      if (!this.isConnected) return null;
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`Redis GET error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set cached data with optional TTL (in seconds)
   */
  async set(key, value, ttl = 3600) {
    try {
      if (!this.isConnected) return false;
      const serialized = JSON.stringify(value);
      if (ttl) {
        await this.client.setEx(key, ttl, serialized);
      } else {
        await this.client.set(key, serialized);
      }
      return true;
    } catch (error) {
      console.error(`Redis SET error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete cached data
   */
  async del(key) {
    try {
      if (!this.isConnected) return false;
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error(`Redis DEL error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Delete multiple keys matching pattern
   */
  async delPattern(pattern) {
    try {
      if (!this.isConnected) return false;
      const keys = await this.client.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
      }
      return true;
    } catch (error) {
      console.error(`Redis DEL pattern error for ${pattern}:`, error);
      return false;
    }
  }

  // ==================== CODE CLIPS CACHING ====================

  /**
   * Cache all code clips
   */
  async cacheClips(clips) {
    return await this.set('codeclips:all', clips, 600); // 10 minutes TTL
  }

  /**
   * Get cached clips
   */
  async getCachedClips() {
    return await this.get('codeclips:all');
  }

  /**
   * Cache single clip
   */
  async cacheClip(clipId, clip) {
    return await this.set(`codeclip:${clipId}`, clip, 600);
  }

  /**
   * Get cached clip
   */
  async getCachedClip(clipId) {
    return await this.get(`codeclip:${clipId}`);
  }

  /**
   * Invalidate clip cache
   */
  async invalidateClipCache(clipId = null) {
    if (clipId) {
      await this.del(`codeclip:${clipId}`);
    }
    await this.del('codeclips:all');
  }

  // ==================== CODE SNIPPETS CACHING ====================

  /**
   * Cache all code snippets
   */
  async cacheSnippets(snippets) {
    return await this.set('snippets:all', snippets, 600);
  }

  /**
   * Get cached snippets
   */
  async getCachedSnippets() {
    return await this.get('snippets:all');
  }

  /**
   * Cache single snippet
   */
  async cacheSnippet(snippetId, snippet) {
    return await this.set(`snippet:${snippetId}`, snippet, 600);
  }

  /**
   * Get cached snippet
   */
  async getCachedSnippet(snippetId) {
    return await this.get(`snippet:${snippetId}`);
  }

  /**
   * Invalidate snippet cache
   */
  async invalidateSnippetCache(snippetId = null) {
    if (snippetId) {
      await this.del(`snippet:${snippetId}`);
    }
    await this.del('snippets:all');
  }

  // ==================== LIKES CACHING ====================

  /**
   * Cache like count and status
   */
  async cacheLikes(contentType, contentId, likes, likedBy) {
    const key = `${contentType}:${contentId}:likes`;
    return await this.set(key, { likes, likedBy }, 3600);
  }

  /**
   * Get cached likes
   */
  async getCachedLikes(contentType, contentId) {
    const key = `${contentType}:${contentId}:likes`;
    return await this.get(key);
  }

  /**
   * Increment like count (optimistic)
   */
  async incrementLikes(contentType, contentId, userId) {
    try {
      if (!this.isConnected) return null;
      const key = `${contentType}:${contentId}:likes`;
      const cached = await this.get(key);
      
      if (cached) {
        const { likedBy = [] } = cached;
        if (!likedBy.includes(userId)) {
          cached.likes = (cached.likes || 0) + 1;
          cached.likedBy = [...likedBy, userId];
          await this.set(key, cached, 3600);
          return cached;
        }
      }
      return null;
    } catch (error) {
      console.error('Redis increment likes error:', error);
      return null;
    }
  }

  /**
   * Decrement like count (optimistic)
   */
  async decrementLikes(contentType, contentId, userId) {
    try {
      if (!this.isConnected) return null;
      const key = `${contentType}:${contentId}:likes`;
      const cached = await this.get(key);
      
      if (cached) {
        const { likedBy = [] } = cached;
        const index = likedBy.indexOf(userId);
        if (index > -1) {
          cached.likes = Math.max((cached.likes || 0) - 1, 0);
          cached.likedBy = likedBy.filter(id => id !== userId);
          await this.set(key, cached, 3600);
          return cached;
        }
      }
      return null;
    } catch (error) {
      console.error('Redis decrement likes error:', error);
      return null;
    }
  }

  // ==================== VIEWS TRACKING ====================

  /**
   * Track view for content (with user deduplication using Sets)
   */
  async trackView(contentType, contentId, userId = null) {
    try {
      if (!this.isConnected) return null;
      
      const viewKey = `${contentType}:${contentId}:views`;
      const userKey = `${contentType}:${contentId}:viewers`;
      
      // If userId provided, check if already viewed
      if (userId) {
        const alreadyViewed = await this.client.sIsMember(userKey, userId);
        if (alreadyViewed) {
          return await this.get(viewKey);
        }
        await this.client.sAdd(userKey, userId);
      }
      
      // Increment view count
      const count = await this.client.incr(viewKey);
      await this.client.expire(viewKey, 86400); // 24 hours TTL
      await this.client.expire(userKey, 86400);
      
      return count;
    } catch (error) {
      console.error('Redis track view error:', error);
      return null;
    }
  }

  /**
   * Get view count
   */
  async getViews(contentType, contentId) {
    try {
      if (!this.isConnected) return null;
      const key = `${contentType}:${contentId}:views`;
      const views = await this.client.get(key);
      return views ? parseInt(views) : 0;
    } catch (error) {
      console.error('Redis get views error:', error);
      return null;
    }
  }

  // ==================== PUB/SUB FOR REAL-TIME UPDATES ====================

  /**
   * Publish like event
   */
  async publishLikeEvent(contentType, contentId, userId, isLiked, newCount) {
    try {
      if (!this.isConnected) return false;
      const channel = `likes:${contentType}:${contentId}`;
      const message = JSON.stringify({
        userId,
        isLiked,
        likes: newCount,
        timestamp: Date.now()
      });
      await this.pubClient.publish(channel, message);
      return true;
    } catch (error) {
      console.error('Redis publish error:', error);
      return false;
    }
  }

  /**
   * Subscribe to like events
   */
  async subscribeToLikes(contentType, contentId, callback) {
    try {
      if (!this.isConnected) return false;
      const channel = `likes:${contentType}:${contentId}`;
      
      await this.subClient.subscribe(channel, (message) => {
        try {
          const data = JSON.parse(message);
          callback(data);
        } catch (error) {
          console.error('Redis subscribe callback error:', error);
        }
      });
      
      return true;
    } catch (error) {
      console.error('Redis subscribe error:', error);
      return false;
    }
  }

  /**
   * Unsubscribe from like events
   */
  async unsubscribeFromLikes(contentType, contentId) {
    try {
      if (!this.isConnected) return false;
      const channel = `likes:${contentType}:${contentId}`;
      await this.subClient.unsubscribe(channel);
      return true;
    } catch (error) {
      console.error('Redis unsubscribe error:', error);
      return false;
    }
  }

  /**
   * Get message subscriber client for Socket.IO integration
   */
  getSubscriberClient() {
    return this.subClient;
  }

  // ==================== CLEANUP ====================

  async disconnect() {
    try {
      if (this.client) await this.client.quit();
      if (this.pubClient) await this.pubClient.quit();
      if (this.subClient) await this.subClient.quit();
      this.isConnected = false;
      console.log('Redis disconnected');
    } catch (error) {
      console.error('Redis disconnect error:', error);
    }
  }
}

// Singleton instance
const redisService = new RedisService();

module.exports = redisService;