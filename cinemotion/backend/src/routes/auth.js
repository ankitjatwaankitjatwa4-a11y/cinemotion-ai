const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const router = express.Router()

// In-memory user store for demo (replace with MongoDB User model in production)
const users = new Map()
const JWT_SECRET = process.env.JWT_SECRET || 'cinemotion-dev-secret-change-in-prod'

function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
}

// POST /api/auth/register
router.post('/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
    body('name').notEmpty().trim()
  ],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })

    const { email, password, name } = req.body
    if (users.has(email)) return res.status(409).json({ message: 'Email already registered' })

    const hashedPassword = await bcrypt.hash(password, 12)
    const user = {
      id: `user_${Date.now()}`, email, name,
      password: hashedPassword, plan: 'free',
      credits: 1000, createdAt: new Date()
    }
    users.set(email, user)

    const token = generateToken(user.id)
    res.status(201).json({
      token,
      user: { id: user.id, email, name, plan: user.plan, credits: user.credits }
    })
  }
)

// POST /api/auth/login
router.post('/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty()
  ],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })

    const { email, password } = req.body
    const user = users.get(email)
    if (!user) return res.status(401).json({ message: 'Invalid credentials' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' })

    const token = generateToken(user.id)
    res.json({
      token,
      user: { id: user.id, email, name: user.name, plan: user.plan, credits: user.credits }
    })
  }
)

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  res.json({ user: req.user })
})

function authenticateToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ message: 'No token provided' })
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = { id: decoded.userId }
    next()
  } catch {
    res.status(401).json({ message: 'Invalid token' })
  }
}

module.exports = router
module.exports.authenticateToken = authenticateToken
