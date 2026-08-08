const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

export async function analyzeReview(reviewText) {
  const token = localStorage.getItem('guestlens-token')

  const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/api$/, '')
const res = await fetch(`${BASE}/api/ai/analyse`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ review: reviewText })
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || 'Analysis failed. Please try again.')
  }

  return data
}

export async function analyzeReviewsSequentially(reviews, onProgress) {
  const results = []
  for (let i = 0; i < reviews.length; i++) {
    const result = await analyzeReview(reviews[i])
    results.push(result)
    onProgress(i + 1, reviews.length)
    if (i < reviews.length - 1) await sleep(1500)
  }
  return results
}