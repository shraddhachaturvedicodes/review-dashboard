const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

const Analysis = require('./models/Analysis')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

// GET /api/analyses — get all
app.get('/api/analyses', async (req, res) => {
  try {
    const analyses = await Analysis.find().sort({ createdAt: -1 })
    res.status(200).json(analyses)
  } catch (err) {
    console.error('GET /api/analyses error:', err.message)
    res.status(500).json({ error: 'Failed to fetch analyses' })
  }
})

// GET /api/analyses/search
app.get('/api/analyses/search', async (req, res) => {
  try {
    const { theme, sentiment, q } = req.query
    const filter = {}
    if (theme) filter.theme = theme
    if (sentiment) filter.sentiment = sentiment
    if (q) filter.review = { $regex: q, $options: 'i' }
    const results = await Analysis.find(filter).sort({ createdAt: -1 })
    res.status(200).json(results)
  } catch (err) {
    console.error('GET /api/analyses/search error:', err.message)
    res.status(500).json({ error: 'Search failed' })
  }
})

// GET /api/analyses/:id — get single
app.get('/api/analyses/:id', async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id)
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' })
    res.status(200).json(analysis)
  } catch (err) {
    console.error('GET /api/analyses/:id error:', err.message)
    res.status(500).json({ error: 'Failed to fetch analysis' })
  }
})

// POST /api/analyses — create
app.post('/api/analyses', async (req, res) => {
  try {
    const { review, sentiment, theme, response } = req.body
    if (!review || !sentiment || !theme || !response) {
      return res.status(400).json({ error: 'review, sentiment, theme, and response are all required' })
    }
    const analysis = await Analysis.create({ review, sentiment, theme, response })
    res.status(201).json(analysis)
  } catch (err) {
    console.error('POST /api/analyses error:', err.message)
    res.status(500).json({ error: 'Failed to create analysis' })
  }
})

// PUT /api/analyses/:id — update
app.put('/api/analyses/:id', async (req, res) => {
  try {
    const analysis = await Analysis.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' })
    res.status(200).json(analysis)
  } catch (err) {
    console.error('PUT /api/analyses/:id error:', err.message)
    res.status(500).json({ error: 'Failed to update analysis' })
  }
})

// DELETE /api/analyses/:id — delete
app.delete('/api/analyses/:id', async (req, res) => {
  try {
    const analysis = await Analysis.findByIdAndDelete(req.params.id)
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' })
    res.status(204).send()
  } catch (err) {
    console.error('DELETE /api/analyses/:id error:', err.message)
    res.status(500).json({ error: 'Failed to delete analysis' })
  }
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Something went wrong on the server' })
})

// Connect to MongoDB FIRST, then start server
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