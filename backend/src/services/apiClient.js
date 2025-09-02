const axios = require('axios');

const RICK_AND_MORTY_API = process.env.RICK_AND_MORTY_API || 'https://rickandmortyapi.com/api';
const HTTP_TIMEOUT = 5000; // 5 seconds
const MAX_RETRIES = 1; // Retry once on failure

// Configure axios with timeout
const apiClient = axios.create({
  timeout: HTTP_TIMEOUT,
  headers: {
    'User-Agent': 'RickAndMorty-GraphQL-Client/1.0'
  }
});

class ApiClient {
 
  static async makeRequest(url, retryCount = 0) {
    try {
      console.log(`Making API request to: ${url} (attempt ${retryCount + 1})`);
      const startTime = Date.now();
      
      const response = await apiClient.get(url);
      const duration = Date.now() - startTime;
      
      console.log(`✅ API request successful in ${duration}ms - Status: ${response.status}`);
      
      if (!response.data) {
        throw new Error('Invalid response: No data received');
      }
      
      return response;
    } catch (error) {
      const duration = Date.now() - (error.config?.metadata?.startTime || Date.now());
      
      console.error(`❌ API request failed after ${duration}ms:`);
      console.error(`   URL: ${url}`);
      console.error(`   Attempt: ${retryCount + 1}/${MAX_RETRIES + 1}`);
      
      if (error.response) {
      
        console.error(`   Status Code: ${error.response.status}`);
        console.error(`   Status Text: ${error.response.statusText}`);
        console.error(`   Response Headers:`, error.response.headers);
        console.error(`   Response Data:`, error.response.data);
        
        if (error.response.status === 500) {
          const errorMsg = `Server error (500): The Rick and Morty API is experiencing internal issues. URL: ${url}`;
          if (retryCount < MAX_RETRIES) {
            console.log(`Retrying request due to server error...`);
            await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second before retry
            return this.makeRequest(url, retryCount + 1);
          }
          throw new Error(errorMsg);
        } else if (error.response.status === 404) {
          // Don't retry 404 errors
          throw error;
        }
      } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        // Timeout error
        console.error(`   Error Type: Timeout (${HTTP_TIMEOUT}ms)`);
        const errorMsg = `Request timeout: The Rick and Morty API did not respond within ${HTTP_TIMEOUT}ms. URL: ${url}`;
        if (retryCount < MAX_RETRIES) {
          console.log(`Retrying request due to timeout...`);
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds before retry
          return this.makeRequest(url, retryCount + 1);
        }
        throw new Error(errorMsg);
      } else if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
        console.error(`   Error Type: Network connectivity (${error.code})`);
        const errorMsg = `Network error: Unable to connect to Rick and Morty API. Please check your internet connection. URL: ${url}`;
        throw new Error(errorMsg);
      } else {
  
        console.error(`   Error Type: ${error.code || 'Unknown'}`);
        console.error(`   Error Message: ${error.message}`);
        
        if (retryCount < MAX_RETRIES) {
          console.log(`Retrying request due to unknown error...`);
          await new Promise(resolve => setTimeout(resolve, 1000));
          return this.makeRequest(url, retryCount + 1);
        }
        throw new Error(`API request failed: ${error.message}. URL: ${url}`);
      }
    }
  }

  static buildCharactersUrl(page = 1, filters = {}) {
    const params = new URLSearchParams({ page: page.toString() });
    
    if (filters.name) params.append('name', filters.name);
    if (filters.status) params.append('status', filters.status);
    if (filters.species) params.append('species', filters.species);
    if (filters.gender) params.append('gender', filters.gender);
    
    return `${RICK_AND_MORTY_API}/character?${params.toString()}`;
  }

  static buildCharacterUrl(id) {
    return `${RICK_AND_MORTY_API}/character/${id}`;
  }

  static async fetchCharacters(page, filters = {}) {
    const params = new URLSearchParams({ page: page.toString() });
    
    // Add filters to params
    if (filters.name) params.append('name', filters.name);
    if (filters.status) params.append('status', filters.status);
    if (filters.species) params.append('species', filters.species);
    if (filters.gender) params.append('gender', filters.gender);
    
    const url = `${RICK_AND_MORTY_API}/character?${params.toString()}`;
    
    const response = await this.makeRequest(url);
    return response.data;
  }

 
  static async fetchAllCharacters(filters = {}) {
    let allCharacters = [];
    let page = 1;
    let hasNextPage = true;
    
    console.log('Fetching all characters from API...');
    
    while (hasNextPage) {
      const params = new URLSearchParams({ page: page.toString() });
      
      if (filters.name) params.append('name', filters.name);
      if (filters.status) params.append('status', filters.status);
      if (filters.species) params.append('species', filters.species);
      if (filters.gender) params.append('gender', filters.gender);
      
      const url = `${RICK_AND_MORTY_API}/character?${params.toString()}`;
      
      try {
        const response = await this.makeRequest(url);
        const data = response.data;
        
        // Validate response structure
        if (!data.results || !Array.isArray(data.results)) {
          throw new Error('Invalid API response: Missing or invalid results array');
        }
        
        allCharacters = allCharacters.concat(data.results);
        
        // Check if there's a next page
        hasNextPage = data.info && data.info.next !== null;
        page++;
        
        console.log(`Fetched page ${page - 1}, total characters: ${allCharacters.length}`);
      } catch (error) {
        if (error.response?.status === 404) {
          hasNextPage = false;
        } else {
          throw error;
        }
      }
    }
    
    console.log(`✅ Fetched all ${allCharacters.length} characters`);
    return allCharacters;
  }

  static async fetchCharacter(id) {
    const url = `${RICK_AND_MORTY_API}/character/${id}`;
    const response = await this.makeRequest(url);
    return response.data;
  }
}

module.exports = ApiClient;