/**
 * CineMotion AI — Database Schema
 * MongoDB with Mongoose ODM
 * ─────────────────────────────────────────────────────────────
 */

// ── User ─────────────────────────────────────────────────────
const UserSchema = {
  _id: ObjectId,
  email: { type: String, unique: true, required: true },
  name: String,
  passwordHash: String,
  plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
  credits: { type: Number, default: 1000 },
  creditsUsed: { type: Number, default: 0 },
  apiKey: { type: String, unique: true },         // hashed
  stripeCustomerId: String,
  stripeSubscriptionId: String,
  settings: {
    defaultResolution: String,
    defaultFps: Number,
    defaultStyle: String,
    emailNotifications: Boolean,
  },
  usage: {
    totalJobs: Number,
    totalDuration: Number,                        // seconds
    storageUsed: Number,                          // bytes
  },
  isAdmin: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false },
  lastLoginAt: Date,
  createdAt: Date,
  updatedAt: Date,
}

// ── Project ───────────────────────────────────────────────────
const ProjectSchema = {
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: String,
  thumbnail: String,                              // S3 URL
  settings: {
    defaultStyle: String,
    defaultResolution: String,
    cameraPreset: String,
  },
  jobIds: [{ type: ObjectId, ref: 'Job' }],
  isArchived: { type: Boolean, default: false },
  createdAt: Date,
  updatedAt: Date,
}

// ── Job ───────────────────────────────────────────────────────
const JobSchema = {
  _id: ObjectId,
  jobId: { type: String, unique: true },          // "job_a3f8c2d9e1"
  userId: { type: ObjectId, ref: 'User' },
  projectId: { type: ObjectId, ref: 'Project' },
  status: {
    type: String,
    enum: ['queued', 'processing', 'completed', 'failed', 'cancelled'],
    default: 'queued'
  },
  progress: { type: Number, default: 0 },
  stage: String,
  params: {
    model: String,
    inputUrl: String,
    inputType: { type: String, enum: ['image', 'video'] },
    prompt: String,
    negativePrompt: String,
    duration: Number,
    fps: Number,
    resolution: String,
    style: String,
    animationPreset: String,
    motionIntensity: Number,
    camera: {
      type: String,
      speed: Number,
      intensity: Number,
    },
    aiControls: {
      creativity: Number,
      consistency: Number,
      cfgScale: Number,
      seed: Number,
      temporalCoherence: Number,
      physicsRealism: Number,
    },
    pipeline: {
      faceLock: Boolean,
      motionSmoothing: Boolean,
      frameStabilization: Boolean,
      depthAwareMotion: Boolean,
      speedRamping: Boolean,
      aiUpscaling: Boolean,
    }
  },
  outputUrl: String,                              // S3 URL
  outputSize: Number,                             // bytes
  creditsUsed: Number,
  estimatedTime: Number,                          // seconds
  actualTime: Number,                             // seconds
  queuePosition: Number,
  gpuWorker: String,                              // worker ID
  error: String,
  metadata: {
    frameCount: Number,
    outputFps: Number,
    outputResolution: String,
    encodingPreset: String,
  },
  createdAt: Date,
  startedAt: Date,
  completedAt: Date,
}

// ── Upload ────────────────────────────────────────────────────
const UploadSchema = {
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User' },
  filename: String,
  originalName: String,
  url: String,                                    // S3 URL
  size: Number,
  mimetype: String,
  type: { type: String, enum: ['image', 'video', 'audio', 'mask', 'depth'] },
  metadata: {
    width: Number,
    height: Number,
    duration: Number,                             // for video
    fps: Number,
  },
  isTemporary: { type: Boolean, default: true },
  expiresAt: Date,
  createdAt: Date,
}

// ── CreditTransaction ─────────────────────────────────────────
const CreditTransactionSchema = {
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User' },
  type: { type: String, enum: ['purchase', 'usage', 'refund', 'bonus', 'subscription'] },
  amount: Number,                                 // positive = added, negative = used
  balance: Number,                                // balance after transaction
  description: String,
  jobId: { type: ObjectId, ref: 'Job' },
  stripePaymentIntentId: String,
  createdAt: Date,
}

// ── AnalyticsEvent ────────────────────────────────────────────
const AnalyticsEventSchema = {
  _id: ObjectId,
  userId: { type: ObjectId, ref: 'User' },
  event: String,                                  // "job.created", "export.downloaded", etc.
  properties: Object,
  ip: String,
  userAgent: String,
  createdAt: Date,
}

// ── Indexes ───────────────────────────────────────────────────
const INDEXES = {
  User: [
    { email: 1 },
    { apiKey: 1 },
    { stripeCustomerId: 1 },
  ],
  Job: [
    { jobId: 1 },
    { userId: 1, createdAt: -1 },
    { status: 1, createdAt: 1 },
  ],
  Upload: [
    { userId: 1, createdAt: -1 },
    { expiresAt: 1 },                             // TTL index
  ],
  CreditTransaction: [
    { userId: 1, createdAt: -1 },
  ],
  AnalyticsEvent: [
    { userId: 1, event: 1, createdAt: -1 },
    { createdAt: 1 },                             // TTL if needed
  ],
}

module.exports = { UserSchema, ProjectSchema, JobSchema, UploadSchema, CreditTransactionSchema }
