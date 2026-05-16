const fs = require('fs')
const path = require('path')
const { v4: uuidv4 } = require('uuid')
const logger = require('../utils/logger')

const LOCAL_UPLOAD_DIR = path.join(__dirname, '../../uploads')
if (!fs.existsSync(LOCAL_UPLOAD_DIR)) {
  fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true })
}

// Lazy-load AWS SDK only if configured
let s3 = null
function getS3() {
  if (s3) return s3
  if (!process.env.AWS_ACCESS_KEY_ID) return null
  try {
    const AWS = require('aws-sdk')
    s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
    })
    logger.info('S3 client initialized')
  } catch {
    logger.warn('AWS SDK not available — using local storage')
  }
  return s3
}

const BUCKET = process.env.AWS_S3_BUCKET || 'cinemotion-uploads'
const CDN = process.env.CDN_BASE_URL || ''

/**
 * Upload a buffer or stream to S3 (or local disk as fallback).
 * Returns the public URL of the uploaded file.
 */
async function uploadFile(buffer, filename, contentType = 'application/octet-stream') {
  const s3Client = getS3()

  if (s3Client) {
    const key = `uploads/${filename}`
    await s3Client.putObject({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
      ACL: 'public-read',
    }).promise()

    const url = CDN ? `${CDN}/${key}` : `https://${BUCKET}.s3.amazonaws.com/${key}`
    logger.info(`Uploaded to S3: ${url}`)
    return url
  }

  // Fallback: local disk
  const localPath = path.join(LOCAL_UPLOAD_DIR, filename)
  fs.writeFileSync(localPath, buffer)
  logger.info(`Saved locally: ${localPath}`)
  return `/uploads/${filename}`
}

/**
 * Delete a file by URL or key from S3 (or local disk).
 */
async function deleteFile(fileUrl) {
  const s3Client = getS3()

  if (s3Client && fileUrl.includes('s3.amazonaws.com')) {
    const key = new URL(fileUrl).pathname.slice(1)
    await s3Client.deleteObject({ Bucket: BUCKET, Key: key }).promise()
    logger.info(`Deleted from S3: ${key}`)
    return
  }

  // Local
  const filename = path.basename(fileUrl)
  const localPath = path.join(LOCAL_UPLOAD_DIR, filename)
  if (fs.existsSync(localPath)) {
    fs.unlinkSync(localPath)
    logger.info(`Deleted locally: ${localPath}`)
  }
}

/**
 * Generate a pre-signed S3 URL for secure time-limited downloads.
 * Falls back to local URL if S3 not configured.
 */
function getDownloadUrl(fileUrl, expiresIn = 3600) {
  const s3Client = getS3()

  if (s3Client && fileUrl.includes('s3.amazonaws.com')) {
    const key = new URL(fileUrl).pathname.slice(1)
    return s3Client.getSignedUrl('getObject', {
      Bucket: BUCKET,
      Key: key,
      Expires: expiresIn,
    })
  }

  return fileUrl
}

/**
 * Get storage usage stats.
 */
function getLocalStorageStats() {
  let totalSize = 0
  let fileCount = 0

  if (fs.existsSync(LOCAL_UPLOAD_DIR)) {
    const files = fs.readdirSync(LOCAL_UPLOAD_DIR)
    fileCount = files.length
    files.forEach((f) => {
      try {
        const stat = fs.statSync(path.join(LOCAL_UPLOAD_DIR, f))
        totalSize += stat.size
      } catch {}
    })
  }

  return {
    fileCount,
    totalSizeBytes: totalSize,
    totalSizeMB: (totalSize / 1024 / 1024).toFixed(2),
    totalSizeGB: (totalSize / 1024 / 1024 / 1024).toFixed(3),
    storageType: getS3() ? 's3' : 'local',
  }
}

module.exports = { uploadFile, deleteFile, getDownloadUrl, getLocalStorageStats }
