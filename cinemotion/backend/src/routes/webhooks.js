const express = require('express')
const { authenticateToken } = require('./auth')
const logger = require('../utils/logger')

// Webhooks router
const webhookRouter = express.Router()

webhookRouter.post('/stripe', express.raw({ type: 'application/json' }), (req, res) => {
  // Stripe webhook handler
  const sig = req.headers['stripe-signature']
  logger.info('Stripe webhook received')
  res.json({ received: true })
})

webhookRouter.post('/gpu-worker', (req, res) => {
  const { jobId, status, progress, outputUrl } = req.body
  logger.info(`GPU worker callback: ${jobId} → ${status} (${progress}%)`)
  res.json({ received: true })
})

// Admin router
const adminRouter = express.Router()

adminRouter.use(authenticateToken)
adminRouter.use((req, res, next) => {
  // In production, check admin role from DB
  next()
})

adminRouter.get('/stats', (req, res) => {
  res.json({
    totalUsers: 142,
    totalJobs: 4827,
    activeJobs: 3,
    gpuUtilization: 0.68,
    creditsIssued: 482700,
    storageUsed: '284GB',
    uptime: process.uptime(),
    version: '1.0.0'
  })
})

adminRouter.get('/jobs', (req, res) => {
  res.json({ jobs: [], message: 'Connect to DB for live data' })
})

adminRouter.get('/users', (req, res) => {
  res.json({ users: [], message: 'Connect to DB for live data' })
})

module.exports = { webhookRouter, adminRouter }
