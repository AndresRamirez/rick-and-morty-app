const CacheService = require('./cacheService');
const ApiClient = require('./apiClient');
const DataProcessor = require('./dataProcessor');

class RickAndMortyService {

  static async getCharacters(page = 1, filters = {}) {
    try {
      // Sanitize inputs
      const sanitizedPage = DataProcessor.sanitizePage(page);
      const sanitizedFilters = DataProcessor.sanitizeFilters(filters);
      
      // Generate cache key and try to get from cache
      const cacheKey = CacheService.generateCharactersKey(sanitizedPage, sanitizedFilters);
      const cachedData = await CacheService.get(cacheKey);
      
      if (cachedData) {
        return cachedData;
      }
      
      // Fetch from API
      const data = await ApiClient.fetchCharacters(sanitizedPage, sanitizedFilters);
      
      // Process and validate the response
      const processedData = DataProcessor.processCharactersResponse(data);
      
      // Cache the result
      await CacheService.set(cacheKey, processedData);
      
      return processedData;
    } catch (error) {
      if (error.response?.status === 404) {
        return DataProcessor.createEmptyResponse();
      }
      throw DataProcessor.formatError(error, 'Failed to fetch characters');
    }
  }
  
  static async getAllCharacters(filters = {}) {
    try {
      // Sanitize filters
      const sanitizedFilters = DataProcessor.sanitizeFilters(filters);
      
      // Generate cache key and try to get from cache
      const cacheKey = CacheService.generateAllCharactersKey(sanitizedFilters);
      const cachedData = await CacheService.get(cacheKey);
      
      if (cachedData) {
        return cachedData;
      }
      
      // Fetch all characters from API
      const allCharacters = await ApiClient.fetchAllCharacters(sanitizedFilters);
      
      // Process the characters
      const processedCharacters = DataProcessor.processCharacters(allCharacters);
      
      // Cache the result
      await CacheService.set(cacheKey, processedCharacters);
      
      return processedCharacters;
    } catch (error) {
      throw DataProcessor.formatError(error, 'Failed to fetch all characters');
    }
  }

  static async getCharacter(id) {
    try {
      // Generate cache key and try to get from cache
      const cacheKey = CacheService.generateCharacterKey(id);
      const cachedData = await CacheService.get(cacheKey);
      
      if (cachedData) {
        return cachedData;
      }
      
      // Fetch from API
      const data = await ApiClient.fetchCharacter(id);
      
      // Process and validate the character
      const processedCharacter = DataProcessor.processCharacter(data);
      
      // Cache the result
      await CacheService.set(cacheKey, processedCharacter);
      
      return processedCharacter;
    } catch (error) {
      if (error.response?.status === 404) {
        return null;
      }
      throw DataProcessor.formatError(error, 'Failed to fetch character');
    }
  }
}

module.exports = { RickAndMortyService };