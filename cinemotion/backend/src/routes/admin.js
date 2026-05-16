const express = require('express')
const { authenticateToken } = require('./auth')
const logger = require('../utils/logger')

const router = express.Router()
router.use(authenticateToken)

router.get('/stats', (req, res) => {
  res.json({
    totalUsers: 142, totalJobs: 4827, activeJobs: 3,
    gpuUtilization: 0.68, creditsIssued: 482700,
    storageUsed: '284GB', uptime: process.uptime(), version: '1.0.0'
  })
})

router.get('/jobs', (req, res) => res.json({ jobs: [] }))
router.get('/users', (req, res) => res.json({ users: [] }))

module.exports = router
