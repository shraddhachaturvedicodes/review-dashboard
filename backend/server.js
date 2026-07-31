const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const session = require('express-session')
const passport = require('./config/passport')
require('dotenv').config()

const Analysis = require('./models/Analysis')
const requireAuth = require('./middleware/requireAuth')
const authRoutes = require('./routes/auth')
const aiRoutes = require('./routes/ai')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({
  origin: [
    'http://localhost:5173',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true
}))
app.use(express.json())
app.use(session({ secret: process.env.JWT_SECRET, resave: false, saveUninitialized: false }))
app.use(passport.initialize())

// Auth routes
app.use('/api/auth', authRoutes)
app.use('/api/ai', aiRoutes)

// GET /api/analyses — protected
app.get('/api/analyses', requireAuth, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.id }).sort({ createdAt: -1 })
    res.status(200).json(analyses)
  } catch (err) {
    console.error('GET /api/analyses error:', err.message)
    res.status(500).json({ error: 'Failed to fetch analyses' })
  }
})

// GET /api/analyses/search
app.get('/api/analyses/search', requireAuth, async (req, res) => {
  try {
    const { theme, sentiment, q } = req.query
    const filter = { userId: req.user.id }
    if (theme) filter.theme = theme
    if (sentiment) filter.sentiment = sentiment
    if (q) filter.review = { $regex: q, $options: 'i' }
    const results = await Analysis.find(filter).sort({ createdAt: -1 })
    res.status(200).json(results)
  } catch (err) {
    res.status(500).json({ error: 'Search failed' })
  }
})

// GET /api/analyses/:id
app.get('/api/analyses/:id', requireAuth, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, userId: req.user.id })
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' })
    res.status(200).json(analysis)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch analysis' })
  }
})

// POST /api/analyses
app.post('/api/analyses', requireAuth, async (req, res) => {
  try {
    const { review, sentiment, theme, response } = req.body
    if (!review || !sentiment || !theme || !response) {
      return res.status(400).json({ error: 'All fields are required' })
    }
    const analysis = await Analysis.create({ review, sentiment, theme, response, userId: req.user.id })
    res.status(201).json(analysis)
  } catch (err) {
    res.status(500).json({ error: 'Failed to create analysis' })
  }
})

// PUT /api/analyses/:id
app.put('/api/analyses/:id', requireAuth, async (req, res) => {
  try {
    const analysis = await Analysis.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true, runValidators: true }
    )
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' })
    res.status(200).json(analysis)
  } catch (err) {
    res.status(500).json({ error: 'Failed to update analysis' })
  }
})

// DELETE /api/analyses/:id
app.delete('/api/analyses/:id', requireAuth, async (req, res) => {
  try {
    const analysis = await Analysis.findOneAndDelete({ _id: req.params.id, userId: req.user.id })
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' })
    res.status(204).send()
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete analysis' })
  }
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Error middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Something went wrong' })
})

// Connect MongoDB then start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas')
    app.listen(PORT, () => {
      console.log(`✅ GuestLens backend running on http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message)
    process.exit(1)
  })