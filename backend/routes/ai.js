const express = require('express')
const requireAuth = require('../middleware/requireAuth')
const router = express.Router()

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

// POST /api/ai/analyse — analyse a single review
router.post('/analyse', requireAuth, async (req, res) => {
  const { review } = req.body

  if (!review || !review.trim()) {
    return res.status(400).json({ error: 'Review text is required' })
  }

  const prompt = `You are an AI assistant for a homestay business. Analyse the following guest review and respond ONLY with a valid JSON object — no markdown, no explanation, no extra text.

Required JSON format:
{
  "sentiment": "Positive" | "Neutral" | "Negative",
  "theme": "Food" | "Host" | "Cleanliness" | "Location" | "Value" | "Experience",
  "response": "A professional 10-20 word management reply"
}

Rules:
- sentiment must be exactly one of: Positive, Neutral, Negative
- theme must be exactly one of: Food, Host, Cleanliness, Location, Value, Experience
- response must be between 10 and 20 words
- Do not return empty fields
- Return only the JSON object, nothing else

Guest review: "${review}"`

  try {
    const apiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'GuestLens'
      },
      body: JSON.stringify({
        model: 'google/gemma-4-26b-a4b-it:free',
        messages: [{ role: 'user', content: prompt }]
      })
    })

    const data = await apiRes.json()

    if (!apiRes.ok) {
      console.error('OpenRouter error:', data)
      return res.status(502).json({ error: 'AI service error. Please try again.' })
    }

    const content = data.choices?.[0]?.message?.content?.trim()
    if (!content) {
      return res.status(502).json({ error: 'Empty response from AI. Please try again.' })
    }

    const cleaned = content.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned)

    res.status(200).json({
      review: review.trim(),
      sentiment: parsed.sentiment,
      theme: parsed.theme,
      response: parsed.response
    })
  } catch (err) {
    console.error('AI route error:', err.message)
    if (err instanceof SyntaxError) {
      return res.status(502).json({ error: 'AI returned invalid format. Please try again.' })
    }
    res.status(500).json({ error: 'Analysis failed. Please try again.' })
  }
})

module.exports = router