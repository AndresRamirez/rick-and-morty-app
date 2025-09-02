const redis = require('redis');

let redisClient;
let isRedisAvailable = false;

const connectRedis = async () => {
  try {
    redisClient = redis.createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            return new Error('Too many retries');
          }
          return Math.min(retries * 100, 3000);
        }
      }
    });

    redisClient.on('error', (err) => {
      console.warn('Redis Client Error (continuing without cache):', err.message);
      isRedisAvailable = false;
    });

    redisClient.on('connect', () => {
      console.log('Connected to Redis');
      isRedisAvailable = true;
    });

    await redisClient.connect();
    isRedisAvailable = true;
    return redisClient;
  } catch (error) {
    console.warn('Redis connection failed, continuing without cache:', error.message);
    isRedisAvailable = false;
    return null;
  }
};

const getRedisClient = () => {
  return isRedisAvailable ? redisClient : null;
};

const isRedisConnected = () => {
  return isRedisAvailable;
};

module.exports = {
  connectRedis,
  getRedisClient,
  isRedisConnected
};