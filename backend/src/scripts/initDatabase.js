const { sequelize } = require('../models');
const { connectRedis } = require('../config/redis');

async function initDatabase() {
  try {
    console.log('🚀 Initializing database...');
    
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    // Sync database (create tables if they don't exist)
    await sequelize.sync({ force: false });
    console.log('✅ Database synchronized.');
    
    // Connect to Redis (optional)
    try {
      await connectRedis();
      console.log('✅ Redis connection established.');
    } catch (error) {
      console.log('⚠️ Redis connection failed, continuing without cache.');
    }
    
    // Database is ready - seeders should be run separately via Sequelize CLI
    
    console.log('🎉 Database initialization completed successfully!');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

// If this script is run directly
if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('✅ Database initialization script completed.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Database initialization script failed:', error);
      process.exit(1);
    });
}

module.exports = { initDatabase };