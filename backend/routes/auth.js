const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const rateLimit = require('express-rate-limit')
const passport = require('passport')
const User = require('../models/User')

const router = express.Router()

// Rate limiter — max 5 requests per 15 minutes on auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many attempts. Please try again after 15 minutes.' }
})

// Helper — generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

// POST /api/auth/register
router.post('/register',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('name').notEmpty().withMessage('Name is required')
  ],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    try {
      const { email, password, name } = req.body
      const existing = await User.findOne({ email })
      if (existing) {
        return res.status(400).json({ error: 'Email already registered' })
      }
      const hashed = await bcrypt.hash(password, 12)
      const user = await User.create({ email, password: hashed, name })
      const token = generateToken(user)
      res.status(201).json({ token, user: { id: user._id, email: user.email, name: user.name } })
    } catch (err) {
      console.error('Register error:', err.message)
      res.status(500).json({ error: 'Registration failed' })
    }
  }
)

// POST /api/auth/login
router.post('/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }
    try {
      const { email, password } = req.body
      const user = await User.findOne({ email })
      if (!user || !user.password) {
        return res.status(400).json({ error: 'Invalid email or password' })
      }
      const match = await bcrypt.compare(password, user.password)
      if (!match) {
        return res.status(400).json({ error: 'Invalid email or password' })
      }
      const token = generateToken(user)
      res.status(200).json({ token, user: { id: user._id, email: user.email, name: user.name } })
    } catch (err) {
      console.error('Login error:', err.message)
      res.status(500).json({ error: 'Login failed' })
    }
  }
)

// GET /api/auth/me — protected route to get current user
router.get('/me', require('../middleware/requireAuth'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.status(200).json(user)
  } catch (err) {
    res.status(500).json({ error: 'Failed to get user' })
  }
})

// GitHub OAuth
router.get('/github', passport.authenticate('github', { scope: ['user:email'] }))

router.get('/github/callback',
  passport.authenticate('github', { failureRedirect: '/login', session: false }),
  (req, res) => {
    const token = generateToken(req.user)
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`)
  }
)

module.exports = router