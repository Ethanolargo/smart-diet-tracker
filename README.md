# Smart Diet Tracker

A full-stack personal diet and weight tracking application. Log your daily weight and calories, track streaks, visualize progress over time, and backfill missed days via an interactive calendar.

---

## Features

- **Authentication** — Register and log in with email/password. Sessions are secured with JWT tokens and passwords are hashed with bcrypt.
- **Profile Setup** — Enter your height, weight, age, activity level, and goal (lose fat / maintain / build muscle). The app calculates your TDEE and macro targets using the Mifflin-St Jeor and Katch-McArdle formulas.
- **Daily Logging** — Log your morning weight, calorie intake, and whether you had a good day.
- **Streak Tracking** — Tracks consecutive good days with a live streak counter.
- **Calendar View** — See every day of the month at a glance. Click any past day to add or edit a log entry, making it easy to backfill missed days.
- **Progress Charts** — Weight trend (last 30 days) and calorie intake (last 14 days) rendered as interactive line and bar charts.
- **Monthly Summary** — Automatic stats per month: good days count, average daily calories, and total weight change.

---

## Tech Stack

**Frontend**
- [React 19](https://react.dev)
- [Vite](https://vitejs.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- [React Router v7](https://reactrouter.com)
- [Recharts](https://recharts.org)
- [Axios](https://axios-http.com)

**Backend**
- [Node.js](https://nodejs.org)
- [Express](https://expressjs.com)
- [Prisma ORM](https://www.prisma.io)
- [SQLite](https://www.sqlite.org)
- [JSON Web Tokens (JWT)](https://jwt.io)
- [bcryptjs](https://github.com/dcodeIO/bcrypt.js)

---

## Project Structure

```
Smart_Diet_tracker/
├── client/                  # React frontend
│   └── src/
│       ├── pages/           # Login, Register, Setup, Dashboard, Calendar, Profile
│       ├── components/      # Navbar
│       ├── api.js           # Axios instance with JWT interceptor
│       ├── AuthContext.jsx  # Global auth state
│       └── utils/macros.js  # TDEE & macro calculations
│
└── server/                  # Express backend
    ├── routes/
    │   ├── auth.js          # Register & login
    │   ├── profile.js       # Profile CRUD
    │   └── logs.js          # Daily log CRUD + streak
    ├── middleware/
    │   └── auth.js          # JWT verification middleware
    ├── prisma/
    │   └── schema.prisma    # Database schema
    └── index.js             # Server entry point
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) v18+
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/smart-diet-tracker.git
   cd smart-diet-tracker
   ```

2. Install server dependencies:
   ```bash
   cd server
   npm install
   ```

3. Install client dependencies:
   ```bash
   cd ../client
   npm install
   ```

4. Set up the server environment variables. Create `server/.env`:
   ```
   DATABASE_URL="file:./prisma/dev.db"
   JWT_SECRET="your-secret-key"
   PORT=3001
   ```

5. Run the database migration:
   ```bash
   cd server
   npx prisma migrate dev
   ```

### Running Locally

Start the backend (from `server/`):
```bash
npm run dev
```

Start the frontend (from `client/`):
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Database Schema

```
User
  ├── id, email, password, name
  ├── Profile (one-to-one)
  │     └── height, startWeight, goalWeight, age, gender, activityLevel, goal, bodyFat
  └── DailyLog[] (one-to-many)
        └── date, morningWeight, calories, didGood
```

---

## License

MIT
