const { RickAndMortyService } = require('../services/rickAndMortyService');
const { Character, Comment } = require('../models');
const { getRedisClient, isRedisConnected } = require('../config/redis');

const commentResolvers = {
  Mutation: {
    addComment: async (_, { characterId, text }) => {
      try {

        const apiChar = await RickAndMortyService.getCharacter(characterId);
        
        if (!apiChar) {
          throw new Error('Character not found');
        }
        
        await Character.findOrCreate({
          where: { id: characterId },
          defaults: {
            ...apiChar,
            isFavorite: false
          }
        });
      
        const comment = await Comment.create({
          characterId,
          text
        });
        
        const redisClient = getRedisClient();
        if (isRedisConnected() && redisClient) {
          try {
  
            await redisClient.del('favoriteCharacters');
      
            const keys = await redisClient.keys('characters:*');
            if (keys.length > 0) {
              await redisClient.del(keys);
            }
          } catch (error) {
            console.error('Redis cache invalidation error:', error);
          }
        }
        
        return comment;
      } catch (error) {
        console.error('Error in addComment resolver:', error);
        throw new Error(`Failed to add comment: ${error.message}`);
      }
    },
    
    deleteComment: async (_, { commentId }) => {
      try {
        const comment = await Comment.findByPk(commentId);
        
        if (!comment) {
          throw new Error('Comment not found');
        }
        
        await comment.destroy();
        
        const redisClient = getRedisClient();
        if (isRedisConnected() && redisClient) {
          try {
        
            await redisClient.del('favoriteCharacters');
            
            const keys = await redisClient.keys('characters:*');
            if (keys.length > 0) {
              await redisClient.del(keys);
            }
          } catch (error) {
            console.error('Redis cache invalidation error:', error);
          }
        }
        
        return true;
      } catch (error) {
        console.error('Error in deleteComment resolver:', error);
        throw new Error(`Failed to delete comment: ${error.message}`);
      }
    }
  }
};

module.exports = { commentResolvers };