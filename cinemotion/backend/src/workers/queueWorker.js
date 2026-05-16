const { getRedis } = require('../config/redis')
const logger = require('../utils/logger')

let queue = null
const activeJobs = new Map()

function setupWorkers(io) {
  const redis = getRedis()
  if (!redis) {
    logger.warn('Queue worker: Redis not available, using inline simulation')
    return
  }

  try {
    const Bull = require('bull')
    queue = new Bull('generation', { redis: { port: 6379, host: '127.0.0.1' } })

    queue.process('generate', 2, async (job) => {
      const { jobId, params } = job.data
      logger.info(`Processing job: ${jobId}`)

      const stages = [
        'Loading models', 'Optical flow analysis', 'Frame interpolation',
        'Temporal diffusion pass', 'Face & object preservation',
        'Depth estimation', 'AI segmentation', 'Motion transfer',
        'Upscaling pipeline', 'Encoding & packaging'
      ]

      for (let i = 0; i < stages.length; i++) {
        await sleep(1500)
        const progress = Math.round(((i + 1) / stages.length) * 100)
        await job.progress(progress)

        if (io) {
          io.to(`job:${jobId}`).emit('job:progress', {
            jobId, progress, stage: stages[i], status: 'processing'
          })
        }
      }

      return { outputUrl: `/uploads/generated_${jobId}.mp4`, jobId }
    })

    queue.on('completed', (job, result) => {
      if (io) {
        io.to(`job:${job.data.jobId}`).emit('job:completed', {
          jobId: job.data.jobId, outputUrl: result.outputUrl
        })
      }
      logger.info(`Job completed via queue: ${job.data.jobId}`)
    })

    queue.on('failed', (job, err) => {
      if (io) {
        io.to(`job:${job.data.jobId}`).emit('job:failed', {
          jobId: job.data.jobId, error: err.message
        })
      }
      logger.error(`Job failed: ${job.data.jobId}`, err)
    })

    logger.info('✅ Queue workers initialized')
  } catch (err) {
    logger.warn('Bull not available:', err.message)
  }
}

async function addToQueue(jobId, jobData, io) {
  if (!queue) throw new Error('Queue not available')
  await queue.add('generate', { jobId, params: jobData.params }, {
    attempts: 3, backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: 100, removeOnFail: 50
  })
}

async function getJobStatus(jobId) {
  if (!queue) return null
  const job = await queue.getJob(jobId)
  if (!job) return null
  const state = await job.getState()
  return { state, progress: job.progress() }
}

async function cancelJob(jobId) {
  if (!queue) return
  try {
    const job = await queue.getJob(jobId)
    if (job) await job.remove()
  } catch (err) {
    logger.warn(`Could not cancel job ${jobId}:`, err.message)
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

module.exports = { setupWorkers, addToQueue, getJobStatus, cancelJob }
