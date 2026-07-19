# GuestLens — AI Prompt Engineering Log

## Feature: Guest Review Analysis

Each guest review submitted on the GuestLens dashboard is analysed by an AI model to extract three pieces of information: sentiment classification, primary theme tagging, and a suggested management response. The AI is called via the OpenRouter API using the `google/gemma-4-31b-it:free` model, through a backend endpoint `POST /api/ai/analyse`.

---

## Prompt Variation 1 — Simple instruction (first attempt)

**Prompt sent to model:**

Analyse this guest review and return JSON with sentiment (Positive/Neutral/Negative), theme (Food/Host/Cleanliness/Location/Value/Experience), and a short management response.

Review: "The host was incredibly warm and the views were breathtaking."

**Output received:**

{"sentiment": "Positive", "theme": "Host", "response": "Thank you for your wonderful feedback!"}

**Issues observed:**
- Occasionally returned extra explanation text before or after the JSON object
- Caused SyntaxError when JSON.parse() tried to parse the full response
- Theme classification was sometimes inconsistent
- Response field was sometimes under 5 words, too short to be useful

---

## Prompt Variation 2 — Strict JSON-only with format specification

**Prompt sent to model:**

Analyse the guest review below. Respond ONLY with a valid JSON object. No markdown, no explanation, no extra text before or after.

Required format: {"sentiment": "Positive|Neutral|Negative", "theme": "Food|Host|Cleanliness|Location|Value|Experience", "response": "10-20 word management reply"}

Review: "The food was below expectations for the price we paid."

**Output received:**

{"sentiment": "Negative", "theme": "Food", "response": "We sincerely apologize and are actively working to improve our food quality and value."}

**Issues observed:**
- More reliable JSON output but still occasionally wrapped in markdown code fences
- Sentiment values sometimes leaked into the theme field
- Theme returned as "Negative" instead of a valid category in some cases

---

## Prompt Variation 3 — Final production prompt with explicit rules and persona (USED IN PRODUCTION)

**Prompt sent to model:**

You are an AI assistant for a homestay business. Analyse the following guest review and respond ONLY with a valid JSON object — no markdown, no explanation, no extra text.

Required JSON format:
{"sentiment": "Positive" | "Neutral" | "Negative", "theme": "Food" | "Host" | "Cleanliness" | "Location" | "Value" | "Experience", "response": "A professional 10-20 word management reply"}

Rules:
- sentiment must be exactly one of: Positive, Neutral, Negative
- theme must be exactly one of: Food, Host, Cleanliness, Location, Value, Experience
- response must be between 10 and 20 words
- Do not return empty fields
- Return only the JSON object, nothing else

Guest review: "The room was spotless and had a beautiful mountain view."

**Output received:**

{"sentiment": "Positive", "theme": "Cleanliness", "response": "Thank you! We take pride in keeping our rooms pristine for every guest."}

---

## Why Prompt 3 Works Best

Prompt 3 outperforms the others for three reasons. First, assigning a clear persona ("AI assistant for a homestay business") gives the model domain context, making the response field more relevant and professional. Second, listing all valid enum values explicitly for both sentiment and theme eliminates ambiguity — the model no longer invents its own categories. Third, the strict "no markdown, no explanation" instruction with reinforcing rules stops the model from wrapping JSON in code fences, which caused SyntaxError failures in earlier versions. A cleanup step using .replace() was also added in the backend as a safety net.

---

## Summary Table

| Variation | Reliable JSON | Correct Theme | Correct Response Length | Used in Production |
|-----------|--------------|---------------|------------------------|-------------------|
| 1 — Simple | No | No | No | No |
| 2 — Strict format | Mostly | Sometimes | Yes | No |
| 3 — Rules + persona | Yes | Yes | Yes | Yes |