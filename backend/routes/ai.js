const express = require('express')
const requireAuth = require('../middleware/requireAuth')
const router = express.Router()

const MODELS = [
  'google/gemma-4-26b-a4b-it:free',
  'meta-llama/llama-3.2-3b-instruct:free',
  'openai/gpt-oss-20b:free',
  'nvidia/nemotron-3-nano-30b-a3b:free',
]

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

const tryModel = async (model, prompt, apiKey) => {
  const apiRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://guestlens-frontend.onrender.com',
      'X-Title': 'GuestLens'
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }]
    })
  })
  const data = await apiRes.json()
  return { ok: apiRes.ok, status: apiRes.status, data }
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

Guest review: "${review}"`

  let lastError = null

  for (const model of MODELS) {
    try {
      console.log(`Trying model: ${model}`)
      const { ok, status, data } = await tryModel(model, prompt, process.env.OPENROUTER_API_KEY)

      if (!ok) {
        console.log(`Model ${model} failed with status ${status}:`, data?.error?.message)
        if (status === 429 || status === 503) {
          await sleep(500)
          continue
        }
        continue
      }

      const content = data.choices?.[0]?.message?.content?.trim()
      if (!content) {
        console.log(`Model ${model} returned empty content`)
        continue
      }

      const cleaned = content.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(cleaned)

      if (!parsed.sentiment || !parsed.theme || !parsed.response) {
        console.log(`Model ${model} returned incomplete JSON`)
        continue
      }

      console.log(`Success with model: ${model}`)
      return res.status(200).json({
        review: review.trim(),
        sentiment: parsed.sentiment,
        theme: parsed.theme,
        response: parsed.response
      })

    } catch (err) {
      console.log(`Model ${model} threw error:`, err.message)
      lastError = err
      continue
    }
  }

  console.error('All models failed')
  return res.status(503).json({
    error: 'AI analysis is temporarily unavailable. All models are busy. Please try again in a minute.'
  })
})

module.exports = router