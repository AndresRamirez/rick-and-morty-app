const { getRedisClient } = require('../config/redis');

const CACHE_TTL = 3600; // 1 hour

class CacheService {
  /**
   * Get data from cache
   * @param {string} key - Cache key
   * @returns {Promise<any|null>} - Cached data or null if not found
   */
  static async get(key) {
    try {
      const redisClient = getRedisClient();
      if (!redisClient) {
        console.warn('Redis client not available');
        return null;
      }

      const cachedData = await redisClient.get(key);
      if (cachedData) {
        console.log('📦 Returning cached data for:', key);
        return JSON.parse(cachedData);
      }
      return null;
    } catch (error) {
      console.warn('Cache read error:', error.message);
      return null;
    }
  }

  /**
   * Set data in cache with TTL
   * @param {string} key - Cache key
   * @param {any} data - Data to cache
   * @param {number} ttl - Time to live in seconds (optional, defaults to CACHE_TTL)
   * @returns {Promise<boolean>} - Success status
   */
  static async set(key, data, ttl = CACHE_TTL) {
    try {
      const redisClient = getRedisClient();
      if (!redisClient) {
        console.warn('Redis client not available');
        return false;
      }

      await redisClient.setEx(key, ttl, JSON.stringify(data));
      console.log('💾 Cached data for:', key);
      return true;
    } catch (error) {
      console.warn('Cache write error:', error.message);
      return false;
    }
  }

  /**
   * Delete data from cache
   * @param {string} key - Cache key
   * @returns {Promise<boolean>} - Success status
   */
  static async delete(key) {
    try {
      const redisClient = getRedisClient();
      if (!redisClient) {
        console.warn('Redis client not available');
        return false;
      }

      await redisClient.del(key);
      console.log('🗑️ Deleted cached data for:', key);
      return true;
    } catch (error) {
      console.warn('Cache delete error:', error.message);
      return false;
    }
  }

  /**
   * Generate cache key for characters with filters
   * @param {number} page - Page number
   * @param {Object} filters - Filter parameters
   * @param {string} sort - Sort parameter
   * @returns {string} Cache key
   */
  static generateCharactersKey(page, filters, sort) {
    return `characters:${page}:${JSON.stringify(filters)}:${sort}`;
  }

  /**
   * Generate cache key for all characters with filters
   * @param {Object} filters - Filter parameters
   * @returns {string} Cache key
   */
  static generateAllCharactersKey(filters) {
    return `allCharacters:${JSON.stringify(filters)}`;
  }

  /**
   * Generate cache key for a single character
   * @param {string|number} id - Character ID
   * @returns {string} Cache key
   */
  static generateCharacterKey(id) {
    return `character:${id}`;
  }

  /**
   * Clear all cache entries matching a pattern
   * @param {string} pattern - Pattern to match (e.g., 'characters:*')
   * @returns {Promise<boolean>} - Success status
   */
  static async clearPattern(pattern) {
    try {
      const redisClient = getRedisClient();
      if (!redisClient) {
        console.warn('Redis client not available');
        return false;
      }

      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(keys);
        console.log(`Cleared ${keys.length} cache entries matching pattern: ${pattern}`);
      }
      return true;
    } catch (error) {
      console.warn('Cache pattern clear error:', error.message);
      return false;
    }
  }
}

module.exports = CacheService;