# Guest Review Intelligence Dashboard

An AI-powered web tool that analyzes guest reviews for eco-homestays — classifying sentiment, tagging themes, and generating management responses using Gemini AI.

## Tech Stack
- Frontend: React 18 + Vite
- Styling: Tailwind CSS
- Backend: Node.js + Express
- AI: Gemini via OpenRouter API
- Charts: Recharts
- CSV Export: PapaParse
- Deployment: Vercel (frontend)

## Core Features
- Single and bulk review input
- AI sentiment classification (Positive / Neutral / Negative)
- Theme tagging (Food, Host, Cleanliness, Location, Value, Experience)
- AI-generated management response via backend endpoint
- Visual analytics dashboard (sentiment + theme charts)
- CSV export of full analysis report
- Save analyses to MongoDB via authenticated API
- Full CRUD on saved analyses — create, read, update, delete from UI
- History page showing all past analyses per user
- Reusable component library (Button, Input, Modal, Toast, Loader)
- Dark/light mode toggle with localStorage persistence
- JWT authentication with register, login, and logout
- GitHub OAuth via Passport.js
- Protected routes — unauthenticated users redirected to /login
- Rate limiting and input validation on auth endpoints
- Error boundary for graceful error handling
- Responsive layout across mobile, tablet, and desktop

## Project Structure
review-dashboard/

├── src/

│   ├── components/

│   │   ├── ui/              # Reusable component library

│   │   ├── Header.jsx

│   │   ├── Footer.jsx

│   │   ├── Hero.jsx

│   │   ├── Card.jsx

│   │   ├── ReviewInput.jsx

│   │   ├── ResultsTable.jsx

│   │   ├── Dashboard.jsx

│   │   └── SummaryCard.jsx

│   ├── pages/

│   │   ├── Home.jsx

│   │   ├── About.jsx

│   │   ├── Login.jsx

│   │   ├── DashboardPage.jsx

│   │   └── History.jsx

│   ├── context/

│   │   └── ThemeContext.jsx

│   └── utils/

│       ├── gemini.js

│       └── api.js

└── backend/

├── server.js

└── package.json

## How to Run Frontend Locally

1. Clone the repo and navigate into it:
git clone https://github.com/shraddhachaturvedicodes/review-dashboard.git

cd review-dashboard
2. Install dependencies:
npm install
3. Create a `.env` file in the project root with:
VITE_GEMINI_API_KEY=your_openrouter_api_key
4. Start the dev server:
npm run dev
5. Open `http://localhost:5173`

## How to Run Backend Locally

1. Navigate to the backend folder:
cd backend
2. Install dependencies:
npm install
3. Create a `.env` file in the backend folder with:
PORT=5000
4. Start the server:
npm run dev
5. The API will be running at `http://localhost:5000/api/analyses`

**Note:** Both the frontend (port 5173) and backend (port 5000) need to run at the same time, in separate terminal windows, for the app to work fully.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|--------------|
| GET | `/api/analyses` | Get all saved analyses |
| GET | `/api/analyses/:id` | Get a single analysis by ID |
| POST | `/api/analyses` | Create a new saved analysis |
| PUT | `/api/analyses/:id` | Update an existing analysis |
| DELETE | `/api/analyses/:id` | Delete an analysis |
| GET | `/api/analyses/search?theme=&sentiment=&q=` | Search/filter analyses |

All endpoints return JSON and use standard HTTP status codes (200, 201, 204, 400, 404, 500).

## Component Library

Located in `src/components/ui/`, exported via a single `index.js`:
- **Button** — variants (primary, secondary, outline), sizes (sm, md, lg)
- **Input** — labeled input with error display
- **Modal** — focus-trapped, closes on Escape or backdrop click
- **Toast** — auto-dismissing notification (success, error, info)
- **Loader** — spinner and skeleton variants

## Project Context

Built as part of the TBI-GEU Summer Internship Program 2026 — AI-Assisted Full Stack Web Development Track.

**Intern:** Shraddha Chaturvedi
**Intern ID:** TBI-26101134
**Institution:** Graphic Era University, Dehradun

## Database

**Choice:** MongoDB Atlas (cloud-hosted NoSQL database)

**Why MongoDB:** Review analyses have a consistent, document-based structure — each analysis is a self-contained record with review text, sentiment, theme, and response. MongoDB's flexible document model fits this perfectly without needing relational joins.

**ODM:** Mongoose — provides schema validation, typed models, and clean async/await query syntax.

**Schema:**

The app has one collection: `analyses`

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| _id | ObjectId | auto | MongoDB auto-generated unique ID |
| review | String | yes | Original guest review text |
| sentiment | String | yes | Positive, Neutral, or Negative |
| theme | String | yes | Food, Host, Cleanliness, Location, Value, or Experience |
| response | String | yes | AI-generated management response |
| createdAt | Date | auto | Timestamp set automatically on creation |

## Set Up the Database

1. Create a free MongoDB Atlas account at mongodb.com/cloud/atlas
2. Create a new M0 (free) cluster
3. Create a database user with read/write access
4. Add your IP to the Network Access list (or allow 0.0.0.0/0 for development)
5. Get your connection string from Connect → Drivers → Node.js
6. Add it to backend/.env as MONGO_URI