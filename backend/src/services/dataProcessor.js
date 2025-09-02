class DataProcessor {
  /**
   * Validate character data structure
   * @param {object} character - Character data to validate
   * @returns {boolean} - True if valid, throws error if invalid
   */
  static validateCharacter(character) {
    if (!character) {
      throw new Error('Character data is null or undefined');
    }
    
    if (!character.id) {
      throw new Error('Invalid character data: Missing required field (id)');
    }
    
    if (!character.name) {
      throw new Error('Invalid character data: Missing required field (name)');
    }
    
    return true;
  }

  /**
   * Validate characters array response
   * @param {object} data - API response data
   * @returns {boolean} - True if valid, throws error if invalid
   */
  static validateCharactersResponse(data) {
    if (!data) {
      throw new Error('Response data is null or undefined');
    }
    
    if (!data.results || !Array.isArray(data.results)) {
      throw new Error('Invalid API response: Missing or invalid results array');
    }
    
    // Validate each character in the results
    data.results.forEach((character, index) => {
      try {
        this.validateCharacter(character);
      } catch (error) {
        throw new Error(`Invalid character at index ${index}: ${error.message}`);
      }
    });
    
    return true;
  }

  /**
   * Process and validate character data
   * @param {Object} character - Character data
   * @returns {Object} Processed character
   */
  static processCharacter(character) {
    if (!character || typeof character !== 'object') {
      throw new Error('Invalid character data: Must be an object');
    }
    
    if (!character.id || !character.name) {
      throw new Error('Invalid character data: Missing required fields (id, name)');
    }
    
    return {
      ...character,
      // Add any additional processing here
      processed: true,
      processedAt: new Date().toISOString()
    };
  }

  /**
   * Process and validate array of characters
   * @param {Array} characters - Array of character data
   * @returns {Array} Processed characters
   */
  static processCharacters(characters) {
    if (!Array.isArray(characters)) {
      throw new Error('Characters data must be an array');
    }
    
    return characters.map((character, index) => {
      try {
        return this.processCharacter(character);
      } catch (error) {
        console.warn(`Warning: Skipping invalid character at index ${index}: ${error.message}`);
        return null;
      }
    }).filter(character => character !== null);
  }

  /**
   * Process API response data
   * @param {object} data - Raw API response data
   * @returns {object} - Processed response data
   */
  static processCharactersResponse(data) {
    this.validateCharactersResponse(data);
    
    return {
      info: {
        count: data.info?.count || 0,
        pages: data.info?.pages || 0,
        next: data.info?.next || null,
        prev: data.info?.prev || null
      },
      results: this.processCharacters(data.results)
    };
  }

  /**
   * Sanitize filter parameters
   * @param {object} filters - Raw filter object
   * @returns {object} - Sanitized filter object
   */
  static sanitizeFilters(filters = {}) {
    const sanitized = {};
    
    const validFilters = {
      name: 'string',
      status: ['alive', 'dead', 'unknown'],
      species: 'string',
      gender: ['female', 'male', 'genderless', 'unknown']
    };
    
    Object.keys(filters).forEach(key => {
      if (validFilters.hasOwnProperty(key) && filters[key]) {
        const value = filters[key].toString().trim();
        
        if (Array.isArray(validFilters[key])) {
          const allowedValues = validFilters[key];
          const matchedValue = allowedValues.find(allowed => 
            allowed.toLowerCase() === value.toLowerCase()
          );
          if (matchedValue) {
            sanitized[key] = matchedValue;
          }
        } else if (validFilters[key] === 'string' && value.length > 0) {
          sanitized[key] = value;
        }
      }
    });
    
    return sanitized;
  }

  /**
   * Validate and sanitize page number
   * @param {any} page - Page number to validate
   * @returns {number} - Valid page number (minimum 1)
   */
  static sanitizePage(page) {
    const pageNum = parseInt(page, 10);
    return isNaN(pageNum) || pageNum < 1 ? 1 : pageNum;
  }

  /**
   * Format error message for API responses
   * @param {Error} error - Original error
   * @param {string} operation - Operation that failed
   * @returns {Error} - Formatted error
   */
  static formatError(error, operation) {
    if (error.response?.status === 404) {
      return new Error(`${operation}: No results found`);
    }
    
    return new Error(`${operation}: ${error.message}`);
  }

  /**
   * Create empty response for 404 cases
   * @returns {object} - Empty response structure
   */
  static createEmptyResponse() {
    return {
      info: {
        count: 0,
        pages: 0,
        next: null,
        prev: null
      },
      results: []
    };
  }
}

module.exports = DataProcessor;