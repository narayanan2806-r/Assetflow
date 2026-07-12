# AssetFlow — Asset Management Module

A complete full-stack asset management system built for a hackathon timeline:
**React (Vite) + Node.js/Express + MySQL + AI Chatbot**.

Covers every module from the plan: Login, Dashboard, Asset Registration, Asset
Allocation, Resource Booking, Organization Overview, Organization Navigation
(department tree), Asset Timeline (Past → Present → Future), and an AI Chatbot.

---

## 1. Architecture

```
assetflow/
├── backend/            Node.js + Express + MySQL API
│   ├── config/db.js         MySQL connection pool
│   ├── middleware/          JWT auth middleware
│   ├── controllers/         Business logic per module
│   ├── routes/               Express routers per module
│   ├── database/schema.sql   Tables + seed data
│   ├── database/seed.js      Creates admin login (bcrypt-hashed password)
│   └── server.js             App entrypoint
└── frontend/           React (Vite) SPA
    └── src/
        ├── api/axios.js       Axios instance with JWT interceptor
        ├── context/AuthContext.jsx
        ├── components/        Sidebar, Navbar, Chatbot, ProtectedRoute
        └── pages/              One page per module
```

**Auth:** JWT (`jsonwebtoken`) + bcrypt password hashing (`bcryptjs`). Every
API route except `/auth/register` and `/auth/login` requires a Bearer token.

**Database:** raw SQL via `mysql2/promise` (no ORM, so it's fast to read/demo
and easy to explain live). Allocation and booking creation both run inside a
transaction with row locking (`SELECT ... FOR UPDATE`) to prevent race
conditions — this is what implements "prevent double allocation" and
"overlap validation" from the plan.

**AI Chatbot:** `AI_PROVIDER` env var selects `openai`, `gemini`, or `mock`.
The chatbot controller always builds a live snapshot of assets/allocations/
bookings from MySQL and grounds the AI's answer in that data. If no API key
is configured (or the provider call fails), it automatically falls back to a
rule-based **mock** responder — so the chatbot demo still works with zero
setup and no internet connection.

---

## 2. Prerequisites

- Node.js 18+
- MySQL 8+ (or MariaDB) running locally

---

## 3. Setup (run these in order)

### a) Database

```bash
mysql -u root -p < backend/database/schema.sql
```

This creates the `assetflow` database, all tables, and seed data (company,
departments, employees, 3 sample assets).

### b) Backend

```bash
cd backend
cp .env.example .env
# edit .env: set DB_PASSWORD to your MySQL password
npm install
npm run seed     # creates admin@assetflow.com / Admin@123 (bcrypt-hashed)
npm run dev      # starts on http://localhost:5000
```

### c) Frontend

```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev             # starts on http://localhost:5173
```

Open `http://localhost:5173`, log in with:

```
email:    admin@assetflow.com
password: Admin@123
```

### d) (Optional) Enable a real AI provider

In `backend/.env`:

```
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
```

or

```
AI_PROVIDER=gemini
GEMINI_API_KEY=...
```

Leave `AI_PROVIDER=mock` (default) to demo without any key.

---

## 4. API Reference

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create a user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET  | `/api/auth/me` | Current user profile |
| GET  | `/api/dashboard/summary` | Dashboard stat cards + recent activity |
| GET/POST | `/api/assets` | List / register assets |
| PUT/DELETE | `/api/assets/:id` | Update / delete an asset |
| GET/POST | `/api/allocations` | List / create allocation (blocks double-allocation) |
| PUT | `/api/allocations/:id/return` | Return an allocated asset |
| GET/POST | `/api/bookings` | List / create booking (blocks overlapping time slots) |
| PUT | `/api/bookings/:id/cancel` | Cancel a booking |
| GET | `/api/organization/overview` | Company profile + summary counts |
| GET | `/api/organization/departments` | Department hierarchy tree with employees |
| GET | `/api/organization/employees` | Employee directory |
| GET/POST | `/api/timeline/:assetId` | Get / add timeline events for an asset |
| POST | `/api/ai/chat` | AI chatbot (grounded in live DB data) |

All routes above (except register/login) require header:
`Authorization: Bearer <token>`.

---

## 5. Key implementation notes (useful for your demo/judging Q&A)

- **Prevent double allocation:** `allocations` insert runs in a MySQL
  transaction with `SELECT ... FOR UPDATE` on the asset row, then checks for
  an existing `status='active'` allocation before inserting — this closes
  the race condition, not just a naive pre-check.
- **Prevent overlapping bookings:** same transactional pattern; the overlap
  query uses the classic interval-overlap condition
  `start_time < :newEnd AND end_time > :newStart`.
- **Organization Navigation** is a genuine recursive tree built server-side
  from a self-referencing `departments` table, rendered recursively on the
  frontend (`DepartmentNode` component).
- **Asset Timeline** buckets `asset_timeline` rows into past / present /
  future by comparing `event_date` to `NOW()`, matching the "Past → Present
  → Future" requirement directly.
- **AI Chatbot never breaks the demo:** provider calls are wrapped in
  try/catch and silently fall back to the mock responder on any failure
  (missing key, network issue, rate limit).

---

## 6. Suggested demo script (fits a live walkthrough)

1. Log in → Dashboard (show stat cards + recent activity).
2. Register a new asset → see it appear as "available".
3. Allocate it to an employee → try allocating the same asset again → show
   the blocked double-allocation.
4. Book a different asset for a time slot → try booking an overlapping slot
   → show the blocked conflict.
5. Organization Overview → Organization Navigation (department tree).
6. Asset Timeline → select the asset you just allocated, show past/present.
7. Open the AI Chatbot → ask "which assets are available?" and "what's
   allocated right now?".
