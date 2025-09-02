const { Character } = require('../models/Character');
const { RickAndMortyService } = require('../services/rickAndMortyService');
const { sequelize } = require('../config/database');


class CharacterUpdater {
  
  /**
   * Update first 15 characters to DB
   */
  static async updateAllCharacters() {
    const startTime = Date.now();
    let stats = {
      total: 0,
      created: 0,
      updated: 0,
      errors: 0,
      startTime: new Date().toISOString(),
      endTime: null,
      duration: null
    };

    try {
      console.log('🚀 Starting update of the first 15 characters...');
      
      await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Get only the first 15 characters (IDs 1-15) to maintain consistency with the seeder
      console.log('Fetching the first 15 characters from Rick and Morty API...');
      const first15Characters = [];
      
      for (let id = 1; id <= 15; id++) {
        try {
          const character = await RickAndMortyService.getCharacter(id);
          if (character) {
            first15Characters.push(character);
          }
        } catch (error) {
          console.warn(`⚠️  Could not fetch character with ID ${id}:`, error.message);
          stats.errors++;
        }
      }
      
      if (first15Characters.length === 0) {
        throw new Error('Could not fetch characters from the API');
      }
      
      stats.total = first15Characters.length;
      console.log(`Fetched ${stats.total} characters from the API`);
      
      console.log('Processing characters in batches...');
      const results = await this.processBatch(first15Characters);
      
      const endTime = Date.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      
      const totalProcessed = results.created + results.updated;
      console.log('\n📈 Update completed:');
      console.log(`   Total characters: ${stats.total}`);
      console.log(`   Created: ${stats.created}`);
      console.log(`   Updated: ${stats.updated}`);
      console.log(`   Errors: ${stats.errors}`);
      console.log(`   Duration: ${stats.duration}`);
      console.log(`   Start: ${stats.startTime}`);
      console.log(`   End: ${stats.endTime}`);
      
      return stats;
      
    } catch (error) {
      const endTime = Date.now();
      stats.endTime = new Date().toISOString();
      stats.duration = `${((endTime - startTime) / 1000).toFixed(2)}s`;
      stats.errors++;
      
      console.error('💥 Error during update:', error.message);
      console.error('Partial statistics:', stats);
      
      throw error;
    }
  }
  
  static async processBatch(batch, stats) {
    const transaction = await sequelize.transaction();
    
    try {
      for (const character of batch) {
        try {
          const existingCharacter = await Character.findByPk(character.id, { transaction });
          
          if (existingCharacter) {
            await existingCharacter.update({
              name: character.name,
              status: character.status,
              species: character.species,
              type: character.type || '',
              gender: character.gender,
              origin: character.origin,
              location: character.location,
              image: character.image,
              episode: character.episode,
              url: character.url,
              created: character.created
            }, { transaction });
            
            stats.updated++;
          } else {
            await Character.create({
              id: character.id,
              name: character.name,
              status: character.status,
              species: character.species,
              type: character.type || '',
              gender: character.gender,
              origin: character.origin,
              location: character.location,
              image: character.image,
              episode: character.episode,
              url: character.url,
              created: character.created,
              isFavorite: false
            }, { transaction });
            
            stats.created++;
          }
        } catch (characterError) {
          console.error(`❌ Error processing character ${character.id}:`, characterError.message);
          stats.errors++;
        }
      }
      
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
  
  static async run() {
    try {
      const result = await this.updateAllCharacters();
      return { success: true, data: result };
    } catch (error) {
      console.error('💥 Critical failure in update:', error);
      return { success: false, error: error.message, stack: error.stack };
    }
  }
}

if (require.main === module) {
  CharacterUpdater.run()
    .then(result => {
      if (result.success) {
        console.log('✅ Script executed successfully');
        process.exit(0);
      } else {
        console.error('❌ Script failed:', result.error);
        process.exit(1);
      }
    })
    .catch(error => {
      console.error('Unhandled error:', error);
      process.exit(1);
    });
}

module.exports = { CharacterUpdater };