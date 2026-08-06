# GuestLens — Guest Review Intelligence Dashboard

An AI-powered web application that analyzes guest reviews for eco-homestays by classifying sentiment, identifying themes, generating AI-powered management responses, and visualizing insights through an interactive dashboard.

---

## Live Deployment

- **Frontend:** https://guestlens-frontend.onrender.com
- **Backend API:** https://guestlens-backend.onrender.com
- **GitHub Repository:** https://github.com/shraddhachaturvedicodes/review-dashboard


---

## Screenshots

### Home Page
![GuestLens Home Page](https://github.com/user-attachments/assets/b1321c42-2df2-4af8-980a-2b93ea613076)

### AI Analysis Dashboard
![GuestLens Dashboard](https://github.com/user-attachments/assets/d254bd31-4bad-4d91-9819-eeb89248404e)

### History Page — Saved Analyses
![GuestLens History](https://github.com/user-attachments/assets/413d7971-712f-46b7-a6f8-59f695c3f8e6)

### Results Table with Sentiment and Theme Badges
![GuestLens Results](https://github.com/user-attachments/assets/59185c1e-7bae-42bb-be5c-9c18cc7595f6)

---

## Known Limitations (Free Tier)

- Render Free Tier spins down after inactivity. The first request may take **30–60 seconds** while the backend wakes up.
- OpenRouter free-tier API has request limits. If AI analysis is rate-limited, wait around **30 seconds** and retry.

---

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS v4
- React Router
- Recharts
- PapaParse

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

### Authentication
- JWT Authentication
- GitHub OAuth (Passport.js)

### AI
- Gemini API (via OpenRouter)

### Deployment
- Render (Frontend + Backend)

---

## Core Features

### Authentication
- User Registration
- User Login
- JWT Authentication
- GitHub OAuth Login
- Protected Routes
- Logout

### AI Review Analysis
- Analyze Single Review
- Analyze Multiple Reviews
- AI Sentiment Classification
- Theme Detection
- AI-generated Management Response

### Dashboard
- Sentiment Analytics
- Theme Distribution
- Interactive Charts
- Summary Cards

### History
- Save Review Analyses
- View Previous Analyses
- Edit Saved Analyses
- Delete Analyses
- Search Analyses

### Export
- CSV Export

### UI Features
- Responsive Design
- Dark Mode / Light Mode
- Toast Notifications
- Error Boundary
- Loading States

### Backend Features
- MongoDB Storage
- Full CRUD Operations
- Input Validation
- Rate Limiting
- Protected REST APIs

---

## Project Structure

```text
review-dashboard/
│
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── index.js
│   │   │
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── Hero.jsx
│   │   ├── Card.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── ReviewInput.jsx
│   │   ├── ResultsTable.jsx
│   │   └── SummaryCard.jsx
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── About.jsx
│   │   ├── AuthCallback.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── History.jsx
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   │
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   │
│   ├── utils/
│   │   ├── api.js
│   │   └── gemini.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── backend/
│   ├── config/
│   │   └── passport.js
│   │
│   ├── middleware/
│   │   └── requireAuth.js
│   │
│   ├── models/
│   │   ├── Analysis.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── ai.js
│   │   └── auth.js
│   │
│   ├── server.js
│   └── package.json
│
├── PROMPTS.md
├── package.json
└── README.md
```

---

## Run Frontend Locally

Clone the repository

```bash
git clone https://github.com/shraddhachaturvedicodes/review-dashboard.git
cd review-dashboard
```

Install dependencies

```bash
npm install
```

Create a `.env` file in project root

```env
VITE_API_URL=http://localhost:5000
```

Run the frontend

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`

---

## Run Backend Locally

Go to backend folder

```bash
cd backend
```

Install packages

```bash
npm install
```

Create `.env` in backend folder

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
OPENROUTER_API_KEY=your_openrouter_api_key
FRONTEND_URL=http://localhost:5173
```

Run backend

```bash
npm run dev
```

Backend runs at `http://localhost:5000/api`

> **Note:** Run both frontend and backend simultaneously in separate terminal windows.

---

## REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register User |
| POST | `/api/auth/login` | Login User |
| GET | `/api/auth/me` | Get Current User |
| GET | `/api/auth/github` | GitHub OAuth |

### Analyses (require Bearer token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analyses` | Get All Analyses |
| GET | `/api/analyses/:id` | Get Single Analysis |
| POST | `/api/analyses` | Save Analysis |
| PUT | `/api/analyses/:id` | Update Analysis |
| DELETE | `/api/analyses/:id` | Delete Analysis |
| GET | `/api/analyses/search` | Search Analyses |

### AI (requires Bearer token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/analyse` | Analyze Guest Review |

All APIs return JSON using standard HTTP response codes: 200, 201, 204, 400, 401, 404, 500.

---

## Reusable Component Library

Located inside `src/components/ui/`

- **Button** — variants (primary, secondary, outline), sizes (sm, md, lg)
- **Input** — labeled input with error display
- **Modal** — focus-trapped, closes on Escape or backdrop click
- **Toast** — auto-dismissing notification (success, error, info)
- **Loader** — spinner and skeleton variants

---

## Database Schema

**Database:** MongoDB Atlas

### Analysis Collection

| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | MongoDB auto-generated ID |
| userId | ObjectId | Reference to User |
| review | String | Original guest review text |
| sentiment | String | Positive / Neutral / Negative |
| theme | String | Food / Host / Cleanliness / Location / Value / Experience |
| response | String | AI-generated management response |
| createdAt | Date | Auto-set timestamp |

---

## Security Features

- JWT Authentication
- Password Hashing (bcrypt)
- Protected API Routes
- Express Validator
- Rate Limiting on auth endpoints
- GitHub OAuth
- Environment Variables (never committed)

---

## Future Improvements

- Multi-language Review Analysis (Hindi support)
- Image Review Support
- Email Notifications
- Admin Dashboard
- Review Trend Prediction
- AI Report Export (PDF)
- Enhanced Analytics

---

## Credits & Acknowledgements

- **OpenRouter** — AI gateway providing access to Google Gemma model
- **MongoDB Atlas** — Free cloud database hosting
- **Render** — Free deployment platform
- **Recharts** — Chart library for analytics
- **PapaParse** — CSV export utility
- **Passport.js** — GitHub OAuth strategy

---

## Project Context

Developed as part of the **TBI-GEU Summer Internship Program 2026 — AI-Assisted Full Stack Web Development Track**

**Author:** Shraddha Chaturvedi
**Intern ID:** TBI-26101134
**Institution:** Graphic Era (Deemed to be University), Dehradun

---

## License

This project was developed for academic and internship purposes under the TBI-GEU Summer Internship Program 2026.
