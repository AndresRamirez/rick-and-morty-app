'use strict';

const axios = require('axios');

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      console.log('Starting character seeding...');
      
      // Check if characters already exist
      const existingCharacters = await queryInterface.sequelize.query(
        'SELECT COUNT(*) as count FROM characters',
        { type: Sequelize.QueryTypes.SELECT }
      );
      
      if (existingCharacters[0].count > 0) {
        console.log(`📊 Database already has ${existingCharacters[0].count} characters. Skipping seeding.`);
        return;
      }
      
      // Fetch first 15 characters from Rick and Morty API
      console.log('📡 Fetching characters from Rick and Morty API...');
      const response = await axios.get('https://rickandmortyapi.com/api/character');
      
      if (response.data.results && response.data.results.length > 0) {
        const first15Characters = response.data.results.slice(0, 15);
        
        const charactersToSeed = first15Characters.map(apiChar => ({
          id: apiChar.id,
          name: apiChar.name,
          status: apiChar.status,
          species: apiChar.species,
          type: apiChar.type || '',
          gender: apiChar.gender,
          origin: JSON.stringify(apiChar.origin),
          location: JSON.stringify(apiChar.location),
          image: apiChar.image,
          episode: JSON.stringify(apiChar.episode),
          url: apiChar.url,
          created: apiChar.created,
          isFavorite: false,
          createdAt: new Date(),
          updatedAt: new Date()
        }));
        
        // Insert characters
        await queryInterface.bulkInsert('characters', charactersToSeed);
        
        console.log(`✅ Successfully seeded ${charactersToSeed.length} characters:`);
        charactersToSeed.forEach((char, index) => {
          console.log(`   ${index + 1}. ${char.name} (${char.species})`);
        });
      } else {
        console.warn('⚠️  No characters found from API');
      }
    } catch (error) {
      console.error('❌ Error seeding characters:', error.message);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('characters', null, {});
  }
};