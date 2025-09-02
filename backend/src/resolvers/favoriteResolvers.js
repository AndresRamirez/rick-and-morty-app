const { RickAndMortyService } = require('../services/rickAndMortyService');
const { Character, Comment } = require('../models');
const { getRedisClient, isRedisConnected } = require('../config/redis');

const CACHE_TTL = 300; // 5 minutes

const favoriteResolvers = {
  Query: {
    favoriteCharacters: async () => {
      try {
        const redisClient = getRedisClient();
        const cacheKey = 'favoriteCharacters';
        
        // Try cache first (if Redis is available)
        if (isRedisConnected() && redisClient) {
          try {
            const cached = await redisClient.get(cacheKey);
            if (cached) {
              console.log('📦 Cache hit for favorite characters');
              return JSON.parse(cached);
            }
          } catch (cacheError) {
            console.warn('Cache read error:', cacheError.message);
          }
        }
        
        const favoriteChars = await Character.findAll({
          where: { isFavorite: true },
          include: [{
            model: Comment,
            as: 'comments',
            order: [['createdAt', 'DESC']]
          }]
        });
        
        // Get fresh data from API for each favorite
        const results = [];
        for (const dbChar of favoriteChars) {
          try {
            const apiChar = await RickAndMortyService.getCharacter(dbChar.id);
            if (apiChar) {
              results.push({
                ...apiChar,
                isFavorite: true,
                comments: dbChar.comments
              });
            }
          } catch (error) {
            console.warn(`Failed to fetch API data for character ${dbChar.id}:`, error.message);
          }
        }
        
        // Cache the result (if Redis is available)
        if (isRedisConnected() && redisClient) {
          try {
            await redisClient.setEx(cacheKey, CACHE_TTL, JSON.stringify(results));
            console.log('💾 Cached favorite characters result');
          } catch (cacheError) {
            console.warn('Cache write error:', cacheError.message);
          }
        }
        
        return results;
      } catch (error) {
        console.error('Error in favoriteCharacters resolver:', error);
        throw new Error(`Failed to fetch favorite characters: ${error.message}`);
      }
    }
  },
  
  Mutation: {
    toggleFavorite: async (_, { characterId }) => {
      try {
        // Get character from API first to ensure it exists
        const apiChar = await RickAndMortyService.getCharacter(characterId);
        
        if (!apiChar) {
          throw new Error('Character not found');
        }
        
        // Find or create character in database
        let [dbChar, created] = await Character.findOrCreate({
          where: { id: characterId },
          defaults: {
            ...apiChar,
            isFavorite: false
          }
        });
        
        // Toggle favorite status
        dbChar.isFavorite = !dbChar.isFavorite;
        await dbChar.save();
        
        // Get comments
        await dbChar.reload({
          include: [{
            model: Comment,
            as: 'comments',
            order: [['createdAt', 'DESC']]
          }]
        });
        
        // Invalidate cache (if Redis is available)
        const redisClient = getRedisClient();
        if (isRedisConnected() && redisClient) {
          try {
            // Clear favorite characters cache
            await redisClient.del('favoriteCharacters');
            // Clear characters cache (all variations)
            const keys = await redisClient.keys('characters:*');
            if (keys.length > 0) {
              await redisClient.del(keys);
            }
          } catch (error) {
            console.error('Redis cache invalidation error:', error);
          }
        }
        
        return {
          ...apiChar,
          isFavorite: dbChar.isFavorite,
          comments: dbChar.comments
        };
      } catch (error) {
        console.error('Error in toggleFavorite resolver:', error);
        throw new Error(`Failed to toggle favorite: ${error.message}`);
      }
    }
  }
};

module.exports = { favoriteResolvers };