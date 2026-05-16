const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { v4: uuidv4 } = require('uuid')
const { authenticateToken } = require('./auth')
const logger = require('../utils/logger')

const router = express.Router()

// Ensure upload directory exists
const UPLOAD_DIR = path.join(__dirname, '../../uploads')
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${uuidv4()}${ext}`)
  }
})

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm']
  if (allowed.includes(file.mimetype)) cb(null, true)
  else cb(new Error(`Unsupported file type: ${file.mimetype}`), false)
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB
})

// POST /api/upload/media
router.post('/media', authenticateToken, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

  const isVideo = req.file.mimetype.startsWith('video/')
  const fileInfo = {
    id: uuidv4(),
    originalName: req.file.originalname,
    filename: req.file.filename,
    url: `/uploads/${req.file.filename}`,
    size: req.file.size,
    mimetype: req.file.mimetype,
    type: isVideo ? 'video' : 'image',
    uploadedAt: new Date()
  }

  logger.info(`File uploaded: ${req.file.filename} (${req.file.size} bytes)`)
  res.json(fileInfo)
})

// POST /api/upload/multi
router.post('/multi', authenticateToken, upload.array('files', 5), (req, res) => {
  if (!req.files?.length) return res.status(400).json({ message: 'No files uploaded' })

  const files = req.files.map(f => ({
    id: uuidv4(),
    originalName: f.originalname,
    filename: f.filename,
    url: `/uploads/${f.filename}`,
    size: f.size,
    mimetype: f.mimetype,
    type: f.mimetype.startsWith('video/') ? 'video' : 'image'
  }))

  res.json({ count: files.length, files })
})

// DELETE /api/upload/:filename
router.delete('/:filename', authenticateToken, (req, res) => {
  const filePath = path.join(UPLOAD_DIR, req.params.filename)
  if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found' })
  fs.unlinkSync(filePath)
  res.json({ message: 'File deleted' })
})

// Error handler for multer
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.message })
  }
  next(err)
})

module.exports = router
