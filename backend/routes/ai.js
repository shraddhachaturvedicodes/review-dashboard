const express = require('express')
const requireAuth = require('../middleware/requireAuth')
const router = express.Router()

const SENTIMENTS = ['Positive', 'Neutral', 'Negative']
const THEMES = ['Food', 'Host', 'Cleanliness', 'Location', 'Value', 'Experience']

// Tried first if available. Anything not found is skipped on a 404.
const PREFERRED = [
  'openrouter/free',
  'google/gemma-4-31b-it:free',
  'google/gemma-4-26b-a4b-it:free',
]

const MAX_ATTEMPTS = 6
const MODEL_LIST_TTL_MS = 10 * 60 * 1000
const REQUEST_TIMEOUT_MS = 20000
const EXCLUDE = /safety|guard|embed|vl\b|vision|code/i

let modelCache = { ids: [], fetchedAt: 0 }

const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Ask OpenRouter which free models exist right now (cached for 10 minutes)
const getFreeModels = async () => {
  const fresh = Date.now() - modelCache.fetchedAt < MODEL_LIST_TTL_MS
  if (fresh && modelCache.ids.length) return modelCache.ids
  try {
    const res = await fetch('https://openrouter.ai/api/v1/models', {
      signal: AbortSignal.timeout(8000),
    })
    const json = await res.json()
    const ids = (json.data || [])
      .map((m) => m.id)
      .filter((id) => id.endsWith(':free') && !EXCLUDE.test(id))
    if (ids.length) modelCache = { ids, fetchedAt: Date.now() }
  } catch (err) {
    console.log('Could not refresh model list:', err.message)
  }
  return modelCache.ids
}

const buildCandidates = async () => {
  const discovered = await getFreeModels()
  const rest = shuffle(discovered.filter((id) => !PREFERRED.includes(id)))
  const preferred = PREFERRED.filter(
    (id) => id === 'openrouter/free' || discovered.includes(id) || discovered.length === 0
  )
  return [...preferred, ...rest].slice(0, MAX_ATTEMPTS)
}

const callModel = async (model, prompt) => {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
      'X-Title': 'GuestLens',
    },
    body: JSON.stringify({
      model,
      max_tokens: 600,
      messages: [{ role: 'user', content: prompt }],
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  const data = await res.json().catch(() => ({}))
  return { ok: res.ok, status: res.status, data }
}

const parseAnalysis = (content) => {
  const match = content.replace(/```json|```/g, '').match(/\{[\s\S]*\}/)
  if (!match) return null
  const parsed = JSON.parse(match[0])
  if (!SENTIMENTS.includes(parsed.sentiment)) return null
  if (!THEMES.includes(parsed.theme)) return null
  if (typeof parsed.response !== 'string' || !parsed.response.trim()) return null
  return {
    sentiment: parsed.sentiment,
    theme: parsed.theme,
    response: parsed.response.trim(),
  }
}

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

Guest review: ${JSON.stringify(review.trim())}`

  const candidates = await buildCandidates()
  console.log('Candidate models:', candidates.join(', '))

  for (const model of candidates) {
    try {
      const { ok, status, data } = await callModel(model, prompt)

      if (!ok) {
        console.log(`Model ${model} failed with status ${status}: ${data?.error?.message || 'no message'}`)
        continue
      }

      const content = data.choices?.[0]?.message?.content?.trim()
      if (!content) {
        console.log(`Model ${model} returned empty content`)
        continue
      }

      const result = parseAnalysis(content)
      if (!result) {
        console.log(`Model ${model} returned invalid or out-of-enum JSON`)
        continue
      }

      console.log(`Success with model: ${model}`)
      return res.status(200).json({ review: review.trim(), ...result })
    } catch (err) {
      console.log(`Model ${model} threw: ${err.message}`)
    }
  }

  console.error('All candidate models failed')
  return res.status(503).json({
    error: 'AI analysis is temporarily unavailable because the free models are busy. Please try again in a minute.',
  })
})

module.exports = router