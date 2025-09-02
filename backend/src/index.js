const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const cors = require('cors');
const morgan = require('morgan');
const cron = require('node-cron');
require('dotenv').config();

const { typeDefs } = require('./schema/typeDefs');
const { resolvers } = require('./resolvers');
const { initDatabase } = require('./scripts/initDatabase');
const loggingMiddleware = require('./middleware/logging');
const { sequelize } = require('./config/database');
const { connectRedis } = require('./config/redis');
const { CharacterUpdater } = require('./scripts/updateCharacters');

async function startServer() {
  const app = express();
  
  // Middleware
  app.use(cors());
  app.use(morgan('combined')); // Logging middleware
  
  // Create Apollo Server
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => ({
      req
    })
  });
  
  await server.start();
  server.applyMiddleware({ app, path: '/graphql' });
  
  const PORT = process.env.PORT || 4000;
  
  try {
    // Initialize database connection only (skip seeding for now)
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    await sequelize.sync({ force: false });
    console.log('✅ Database synchronized.');
    
    // Initialize Redis connection
    try {
      await connectRedis();
      console.log('✅ Redis connection established.');
    } catch (error) {
      console.warn('⚠️ Redis connection failed, continuing without cache:', error.message);
    }
    
    app.listen(PORT, () => {
      console.log(`🚀 Server ready at http://localhost:${PORT}${server.graphqlPath}`);
      
      // Set up cron job to update characters every 12 hours
      setupCharacterUpdateCron();
    });
  } catch (error) {
    console.error('❌ Unable to start server:', error);
    process.exit(1);
  }
}

/**
 * Sets up the cron job to update characters every 12 hours
 */
function setupCharacterUpdateCron() {
  // Cron job that runs every 12 hours (at 00:00 and 12:00)
  cron.schedule('0 0,12 * * *', async () => {
    const timestamp = new Date().toISOString();
    console.log(`\n🕐 [${timestamp}] Starting scheduled character update...`);
    
    try {
      const result = await CharacterUpdater.run();
      
      if (result.success) {
        console.log(`✅ [${timestamp}] Scheduled update completed successfully`);
        console.log(`Statistics: ${result.data.created} created, ${result.data.updated} updated, ${result.data.errors} errors`);
      } else {
        console.error(`❌ [${timestamp}] Scheduled update failed:`, result.error);
      }
    } catch (error) {
      console.error(`💥 [${timestamp}] Critical error in scheduled update:`, error.message);
    }
  }, {
    scheduled: true,
    timezone: "America/Bogota"
  });
  
  console.log('⏰ Cron job configured: character update every 12 hours (00:00 and 12:00)');
}

startServer();