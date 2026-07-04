const mongoose = require('mongoose')

/**
 * Analysis model
 * Fields: review, sentiment, theme, response, createdAt
 */
const analysisSchema = new mongoose.Schema({
  review: {
    type: String,
    required: true,
    trim: true
  },
  sentiment: {
    type: String,
    required: true,
    enum: ['Positive', 'Neutral', 'Negative']
  },
  theme: {
    type: String,
    required: true,
    enum: ['Food', 'Host', 'Cleanliness', 'Location', 'Value', 'Experience']
  },
  response: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

module.exports = mongoose.model('Analysis', analysisSchema)