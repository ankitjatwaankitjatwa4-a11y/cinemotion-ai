const Redis = require('ioredis')
const logger = require('../utils/logger')

let redis = null

async function connectRedis() {
  try {
    redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      lazyConnect: true, maxRetriesPerRequest: 1, retryStrategy: () => null
    })
    await redis.connect()
    logger.info('✅ Redis connected')
  } catch (err) {
    logger.warn('Redis not available — queue features disabled:', err.message)
    redis = null
  }
}

function getRedis() { return redis }

module.exports = { connectRedis, getRedis }
