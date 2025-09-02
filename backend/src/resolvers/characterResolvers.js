const { RickAndMortyService } = require('../services/rickAndMortyService');
const { Character, Comment } = require('../models');
const { Op } = require('sequelize');
const { getRedisClient, isRedisConnected } = require('../config/redis');

const CACHE_TTL = 300; // 5 minutes

const characterResolvers = {
  Query: {
    characters: async (_, { page = 1, filters = {}, sortBy = 'id', sortOrder = 'ASC' }) => {
      try {
        const redisClient = getRedisClient();
        const cacheKey = `characters:${page}:${JSON.stringify(filters)}:${sortBy}:${sortOrder}`;
        
        if (isRedisConnected() && redisClient) {
          try {
            const cached = await redisClient.get(cacheKey);
            if (cached) {
              console.log('📦 Cache hit for characters query');
              return JSON.parse(cached);
            }
          } catch (cacheError) {
            console.warn('Cache read error:', cacheError.message);
          }
        }
        
        const apiData = await RickAndMortyService.getCharacters(page, filters);
        
        if (!apiData.results || apiData.results.length === 0) {
          return { info: { count: 0, pages: 0 }, results: [] };
        }
        
        const characterIds = apiData.results.map(char => char.id);
        
        const dbCharacters = await Character.findAll({
          where: { id: { [Op.in]: characterIds } },
          include: [{
            model: Comment,
            as: 'comments',
            order: [['createdAt', 'DESC']]
          }]
        });
        
        const dbCharMap = {};
        dbCharacters.forEach(char => {
          dbCharMap[char.id] = char;
        });
        
        let results = apiData.results.map(apiChar => {
          const dbChar = dbCharMap[apiChar.id];
          return {
            ...apiChar,
            isFavorite: dbChar ? dbChar.isFavorite : false,
            comments: dbChar ? dbChar.comments : []
          };
        });
        
        if (sortBy && sortOrder) {
          results.sort((a, b) => {
            let aVal = a[sortBy];
            let bVal = b[sortBy];
            
            if (typeof aVal === 'string') {
              aVal = aVal.toLowerCase();
              bVal = bVal.toLowerCase();
            }
            
            if (sortOrder === 'DESC') {
              return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
            } else {
              return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
            }
          });
        }
        
        const result = {
          info: apiData.info,
          results
        };
        
        if (isRedisConnected() && redisClient) {
          try {
            await redisClient.setEx(cacheKey, CACHE_TTL, JSON.stringify(result));
            console.log('💾 Cached characters query result');
          } catch (cacheError) {
            console.warn('Cache write error:', cacheError.message);
          }
        }
        
        return result;
      } catch (error) {
        console.error('Error in characters resolver:', error);
        throw new Error(`Failed to fetch characters: ${error.message}`);
      }
    },
    
    character: async (_, { id }) => {
      try {
        const apiChar = await RickAndMortyService.getCharacter(id);
        
        if (!apiChar) {
          return null;
        }

        const dbChar = await Character.findByPk(id, {
          include: [{
            model: Comment,
            as: 'comments',
            order: [['createdAt', 'DESC']]
          }]
        });
        
        return {
          ...apiChar,
          isFavorite: dbChar ? dbChar.isFavorite : false,
          comments: dbChar ? dbChar.comments : []
        };
      } catch (error) {
        console.error('Error in character resolver:', error);
        throw new Error(`Failed to fetch character: ${error.message}`);
      }
    },
    
    getAllCharacters: async (_, { filters = {}, sortBy, sortOrder }) => {
      try {
        const redisClient = getRedisClient();

        const cacheKey = sortBy && sortOrder 
          ? `getAllCharacters:${JSON.stringify(filters)}:${sortBy}:${sortOrder}`
          : `getAllCharacters:${JSON.stringify(filters)}`;
        
        if (isRedisConnected() && redisClient) {
          try {
            const cached = await redisClient.get(cacheKey);
            if (cached) {
              console.log('📦 Cache hit for getAllCharacters query');
              return JSON.parse(cached);
            }
          } catch (cacheError) {
            console.warn('Cache read error:', cacheError.message);
          }
        }
        
        const allCharacters = [];
        let page = 1;
        let hasNextPage = true;
        
        while (hasNextPage) {
          const apiData = await RickAndMortyService.getCharacters(page, filters);
          
          if (apiData.results && apiData.results.length > 0) {
            allCharacters.push(...apiData.results);
            hasNextPage = apiData.info.next !== null;
            page++;
          } else {
            hasNextPage = false;
          }
        }
        
        if (allCharacters.length === 0) {
          return [];
        }
        
        const characterIds = allCharacters.map(char => char.id);
        
        const dbCharacters = await Character.findAll({
          where: {
            id: {
              [Op.in]: characterIds
            }
          },
          include: [{
            model: Comment,
            as: 'comments',
            order: [['createdAt', 'DESC']]
          }]
        });
        
        const dbCharacterMap = {};
        dbCharacters.forEach(dbChar => {
          dbCharacterMap[dbChar.id] = dbChar;
        });
        
        let results = allCharacters.map(apiChar => {
          const dbChar = dbCharacterMap[apiChar.id];
          return {
            ...apiChar,
            isFavorite: dbChar ? dbChar.isFavorite : false,
            comments: dbChar ? dbChar.comments : []
          };
        });
        
        results.sort((a, b) => {
          let aVal = a[sortBy];
          let bVal = b[sortBy];
          
          if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
          }
          
          if (sortOrder === 'DESC') {
            return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
          } else {
            return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
          }
        });
        
        if (isRedisConnected() && redisClient) {
          try {
            await redisClient.setEx(cacheKey, CACHE_TTL, JSON.stringify(results));
            console.log('💾 Cached getAllCharacters query result');
          } catch (cacheError) {
            console.warn('Cache write error:', cacheError.message);
          }
        }
        
        return results;
      } catch (error) {
        console.error('Error in getAllCharacters resolver:', error);
        throw new Error(`Failed to fetch all characters: ${error.message}`);
      }
    }
  }
};

module.exports = { characterResolvers };