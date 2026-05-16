const mongoose = require('mongoose')
const logger = require('../utils/logger')

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cinemotion'
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    logger.info('✅ MongoDB connected')
  } catch (err) {
    logger.warn('MongoDB not available — running without database:', err.message)
    // Graceful degradation for local dev without DB
  }
}

module.exports = { connectDB }
