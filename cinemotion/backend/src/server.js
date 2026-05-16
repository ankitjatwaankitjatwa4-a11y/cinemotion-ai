require('dotenv').config()
require('express-async-errors')

const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const compression = require('compression')
const path = require('path')

const { connectDB } = require('./config/database')
const { connectRedis } = require('./config/redis')
const { setupWorkers } = require('./workers/queueWorker')
const logger = require('./utils/logger')

// Routes
const authRoutes = require('./routes/auth')
const generateRoutes = require('./routes/generate')
const projectRoutes = require('./routes/projects')
const uploadRoutes = require('./routes/upload')
const webhookRoutes = require('./routes/webhooks')
const adminRoutes = require('./routes/admin')

const app = express()
const server = http.createServer(app)

// Socket.IO setup
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000', methods: ['GET', 'POST'] }
})
app.set('io', io)

// Middleware
app.use(helmet({ contentSecurityPolicy: false }))
app.use(compression())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }))
app.use(morgan('dev'))
app.use(express.json({ limit: '50mb' }))
app.use(express.urlencoded({ extended: true, limit: '50mb' }))

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/generate', generateRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/upload', uploadRoutes)
app.use('/api/webhooks', webhookRoutes)
app.use('/api/admin', adminRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', gpu: process.env.GPU_ENABLED === 'true', timestamp: new Date() })
})

// Socket.IO events
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`)
  socket.on('subscribe:job', (jobId) => socket.join(`job:${jobId}`))
  socket.on('unsubscribe:job', (jobId) => socket.leave(`job:${jobId}`)  )
  socket.on('disconnect', () => logger.info(`Client disconnected: ${socket.id}`))
})

// Error handler
app.use((err, req, res, next) => {
  logger.error(err.message, { stack: err.stack })
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' })
})

const PORT = process.env.PORT || 5000

async function start() {
  try {
    await connectDB()
    await connectRedis()
    setupWorkers(io)
    server.listen(PORT, () => logger.info(`🚀 CineMotion API running on port ${PORT}`))
  } catch (err) {
    logger.error('Startup error:', err)
    process.exit(1)
  }
}

start()

module.exports = { app, io }
