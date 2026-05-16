const express = require('express')
const { v4: uuidv4 } = require('uuid')
const { body, validationResult } = require('express-validator')
const { authenticateToken } = require('./auth')
const { addToQueue, getJobStatus, cancelJob } = require('../workers/queueWorker')
const logger = require('../utils/logger')

const router = express.Router()

// In-memory job store (replace with Redis/DB in production)
const jobs = new Map()

// POST /api/generate
router.post('/',
  authenticateToken,
  [
    body('model').optional().isString(),
    body('duration').isInt({ min: 1, max: 60 }),
    body('resolution').isIn(['720p', '1080p', '4K']),
    body('fps').isInt({ min: 12, max: 120 }),
  ],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })

    const jobId = `job_${uuidv4().replace(/-/g, '').slice(0, 12)}`
    const job = {
      id: jobId,
      userId: req.user.id,
      status: 'queued',
      progress: 0,
      stage: 'Queued',
      params: req.body,
      createdAt: new Date(),
      estimatedTime: estimateTime(req.body),
      queuePosition: jobs.size + 1,
      creditsRequired: calcCredits(req.body),
    }

    jobs.set(jobId, job)

    // Add to processing queue
    try {
      await addToQueue(jobId, job, req.app.get('io'))
    } catch (err) {
      logger.warn('Queue unavailable, running inline simulation')
      simulateGeneration(jobId, job, req.app.get('io'))
    }

    logger.info(`Job created: ${jobId}`)
    res.status(202).json({
      job_id: jobId,
      status: 'queued',
      estimated_time: job.estimatedTime,
      queue_position: job.queuePosition,
      credits_used: job.creditsRequired,
    })
  }
)

// GET /api/generate/status/:jobId
router.get('/status/:jobId', authenticateToken, (req, res) => {
  const job = jobs.get(req.params.jobId)
  if (!job) return res.status(404).json({ message: 'Job not found' })
  if (job.userId !== req.user.id) return res.status(403).json({ message: 'Forbidden' })

  res.json({
    job_id: job.id,
    status: job.status,
    progress: job.progress,
    stage: job.stage,
    output_url: job.outputUrl || null,
    error: job.error || null,
    created_at: job.createdAt,
    completed_at: job.completedAt || null,
  })
})

// GET /api/generate/download/:jobId
router.get('/download/:jobId', authenticateToken, (req, res) => {
  const job = jobs.get(req.params.jobId)
  if (!job) return res.status(404).json({ message: 'Job not found' })
  if (job.userId !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
  if (job.status !== 'completed') return res.status(400).json({ message: 'Job not completed yet' })

  res.json({ download_url: job.outputUrl, expires_in: 3600 })
})

// POST /api/generate/batch
router.post('/batch', authenticateToken, async (req, res) => {
  const { jobs: batchJobs } = req.body
  if (!Array.isArray(batchJobs) || batchJobs.length > 10) {
    return res.status(400).json({ message: 'Batch must be 1–10 jobs' })
  }

  const results = batchJobs.map((params, i) => {
    const jobId = `job_${uuidv4().replace(/-/g, '').slice(0, 12)}`
    const job = {
      id: jobId, userId: req.user.id, status: 'queued', progress: 0,
      params, createdAt: new Date(), queuePosition: jobs.size + i + 1,
    }
    jobs.set(jobId, job)
    return { job_id: jobId, queue_position: job.queuePosition }
  })

  res.status(202).json({ batch_size: results.length, jobs: results })
})

// GET /api/generate/queue
router.get('/queue', authenticateToken, (req, res) => {
  const userJobs = [...jobs.values()]
    .filter(j => j.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 20)
    .map(j => ({ id: j.id, status: j.status, progress: j.progress, stage: j.stage, createdAt: j.createdAt }))

  res.json({ total: userJobs.length, jobs: userJobs })
})

// DELETE /api/generate/cancel/:jobId
router.delete('/cancel/:jobId', authenticateToken, async (req, res) => {
  const job = jobs.get(req.params.jobId)
  if (!job) return res.status(404).json({ message: 'Job not found' })
  if (job.userId !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
  if (!['queued', 'processing'].includes(job.status)) {
    return res.status(400).json({ message: 'Cannot cancel job in current state' })
  }

  job.status = 'cancelled'
  jobs.set(job.id, job)
  await cancelJob(job.id)

  res.json({ message: 'Job cancelled', job_id: job.id })
})

// GET /api/generate/history
router.get('/history', authenticateToken, (req, res) => {
  const page = parseInt(req.query.page) || 1
  const limit = parseInt(req.query.limit) || 20
  const userJobs = [...jobs.values()]
    .filter(j => j.userId === req.user.id && j.status === 'completed')
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))

  const total = userJobs.length
  const paginated = userJobs.slice((page - 1) * limit, page * limit)

  res.json({ total, page, limit, jobs: paginated })
})

// Helpers
function estimateTime({ duration = 10, resolution = '1080p', fps = 24 }) {
  const base = duration * 4
  const resMult = resolution === '4K' ? 2.5 : resolution === '1080p' ? 1.5 : 1
  const fpsMult = fps >= 60 ? 1.5 : 1
  return Math.round(base * resMult * fpsMult)
}

function calcCredits({ duration = 10, resolution = '1080p', fps = 24 }) {
  const base = duration * 10
  const resMult = resolution === '4K' ? 3 : resolution === '1080p' ? 2 : 1
  return base * resMult
}

// Simulate generation progress (replace with real GPU pipeline)
function simulateGeneration(jobId, job, io) {
  const stages = [
    'Initializing pipeline', 'Loading models', 'Running optical flow',
    'Frame interpolation', 'Temporal diffusion', 'Face preservation',
    'AI segmentation', 'Upscaling output', 'Encoding video', 'Finalizing'
  ]
  let progress = 0
  let stageIdx = 0

  const interval = setInterval(() => {
    progress = Math.min(100, progress + Math.random() * 4 + 1)
    stageIdx = Math.min(stages.length - 1, Math.floor((progress / 100) * stages.length))

    job.progress = Math.floor(progress)
    job.stage = stages[stageIdx]
    job.status = 'processing'
    jobs.set(jobId, job)

    if (io) {
      io.to(`job:${jobId}`).emit('job:progress', {
        jobId, progress: job.progress, stage: job.stage, status: 'processing'
      })
    }

    if (progress >= 100) {
      clearInterval(interval)
      job.status = 'completed'
      job.progress = 100
      job.stage = 'Done'
      job.outputUrl = `/uploads/generated_${jobId}.mp4`
      job.completedAt = new Date()
      jobs.set(jobId, job)

      if (io) {
        io.to(`job:${jobId}`).emit('job:completed', {
          jobId, outputUrl: job.outputUrl, completedAt: job.completedAt
        })
      }
      logger.info(`Job completed: ${jobId}`)
    }
  }, 300)
}

module.exports = router
module.exports.jobs = jobs
