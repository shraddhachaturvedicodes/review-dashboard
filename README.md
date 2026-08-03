# GuestLens — Guest Review Intelligence Dashboard

An AI-powered web application that analyzes guest reviews for eco-homestays by classifying sentiment, identifying themes, generating AI-powered management responses, and visualizing insights through an interactive dashboard.

---

# Live Deployment

- **Frontend:** https://guestlens-frontend.onrender.com
- **Backend API:** https://guestlens-backend.onrender.com
- **GitHub Repository:** https://github.com/shraddhachaturvedicodes/review-dashboard

---

# Known Limitations (Free Tier)

- Render Free Tier spins down after inactivity. The first request may take **30–60 seconds** while the backend wakes up.
- OpenRouter free-tier API has request limits. If AI analysis is rate-limited, wait around **30 seconds** and retry.

---

# Tech Stack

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

- Render (Frontend)
- Render (Backend)

---

# Core Features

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

# Project Structure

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
│   │   ├── ReviewInput.jsx
│   │   ├── ResultsTable.jsx
│   │   └── SummaryCard.jsx
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── About.jsx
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
│   │   ├── analyses.js
│   │   └── auth.js
│   │
│   ├── server.js
│   └── package.json
│
├── package.json
└── README.md
```

---

# Run Frontend Locally

Clone the repository

```bash
git clone https://github.com/shraddhachaturvedicodes/review-dashboard.git

cd review-dashboard
```

Install dependencies

```bash
npm install
```

Create a `.env` file

```env
VITE_API_URL=http://localhost:5000
```

Run the frontend

```bash
npm run dev
```

Frontend runs at

```
http://localhost:5173
```

---

# Run Backend Locally

Go to backend folder

```bash
cd backend
```

Install packages

```bash
npm install
```

Create `.env`

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

GITHUB_CLIENT_ID=your_github_client_id

GITHUB_CLIENT_SECRET=your_github_client_secret

OPENROUTER_API_KEY=your_openrouter_api_key

FRONTEND_URL=http://localhost:5173

BACKEND_URL=http://localhost:5000
```

Run backend

```bash
npm run dev
```

Backend runs at

```
http://localhost:5000/api
```

> **Note:** Run both frontend and backend simultaneously in separate terminal windows.

---

# REST API Endpoints

## Authentication

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/register` | Register User |
| POST | `/api/auth/login` | Login User |
| GET | `/api/auth/me` | Get Current User |
| GET | `/api/auth/github` | GitHub OAuth |

---

## Analyses

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/analyses` | Get All Analyses |
| GET | `/api/analyses/:id` | Get Single Analysis |
| POST | `/api/analyses` | Save Analysis |
| PUT | `/api/analyses/:id` | Update Analysis |
| DELETE | `/api/analyses/:id` | Delete Analysis |
| GET | `/api/analyses/search` | Search Analyses |

---

## AI

| Method | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/ai/analyse` | Analyze Guest Review |

---

All APIs return JSON using standard HTTP response codes.

- 200 OK
- 201 Created
- 204 No Content
- 400 Bad Request
- 401 Unauthorized
- 404 Not Found
- 500 Internal Server Error

---

# Reusable Component Library

Located inside

```
src/components/ui/
```

Components

- Button
- Input
- Modal
- Toast
- Loader

Features include

- Multiple variants
- Responsive
- Accessible
- Reusable throughout the application

---

# Database Schema

Database: **MongoDB Atlas**

## Analysis Collection

| Field | Type | Description |
|--------|------|-------------|
| _id | ObjectId | MongoDB ID |
| userId | ObjectId | User Reference |
| review | String | Guest Review |
| sentiment | String | Positive / Neutral / Negative |
| theme | String | Review Theme |
| response | String | AI-generated Response |
| createdAt | Date | Timestamp |

---

# Security Features

- JWT Authentication
- Password Hashing (bcrypt)
- Protected API Routes
- Express Validator
- Rate Limiting
- GitHub OAuth
- Environment Variables
- MongoDB Authentication

---

# Deployment

### Frontend

Render

https://guestlens-frontend.onrender.com

### Backend

Render

https://guestlens-backend.onrender.com

---

# Future Improvements

- Multi-language Review Analysis
- Image Review Support
- Email Notifications
- Admin Dashboard
- Review Trend Prediction
- AI Report Export (PDF)
- Cloud Storage Integration
- Enhanced Analytics

---

# Project Context

Developed as part of the

**TBI-GEU Summer Internship Program 2026**

**AI-Assisted Full Stack Web Development Track**

---

# Author

**Shraddha Chaturvedi**

**Intern ID:** TBI-26101134

**Graphic Era University, Dehradun**

---

# License

This project was developed for academic and internship purposes under the TBI-GEU Summer Internship Program 2026.