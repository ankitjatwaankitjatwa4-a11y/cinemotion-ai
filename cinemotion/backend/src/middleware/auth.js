const jwt = require('jsonwebtoken')
const rateLimit = require('express-rate-limit')

const JWT_SECRET = process.env.JWT_SECRET || 'cinemotion-dev-secret-change-in-prod'

function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ message: 'Authentication required' })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { message: 'Too many requests, please slow down' },
  standardHeaders: true,
  legacyHeaders: false,
})

const generateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { message: 'Generation rate limit reached (10/min)' },
})

const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { message: 'Upload rate limit reached (20/min)' },
})

module.exports = { authenticate, apiLimiter, generateLimiter, uploadLimiter }
