<<<<<<< HEAD
# FleetFlow – Fleet & Logistics Management

FleetFlow is built with **React (frontend)** and **Node.js + Express (backend)**. No XML: all UI is HTML/CSS/JavaScript; backend is JavaScript (Node).

## Why this stack?

- **React + Node + Express**: One language (JavaScript), rich UI for dashboards, good fit for real-time KPIs and tables.
- **Alternative** (HTML/CSS/JS + FastAPI) would use Python for API and separate frontend; React gives a better SPA experience for a command-center app.

## Quick start

### Prerequisites

- **Node.js** 18+ installed
- **PostgreSQL** installed (or use Docker/cloud database)
- See `backend/DATABASE-SETUP.md` for database setup options

### 1. Setup Database

**Option A: Docker (Easiest)**
```bash
docker run --name fleetflow-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=fleetflow \
  -p 5432:5432 \
  -d postgres:15
```

**Option B: Local PostgreSQL**
```bash
# Create database
psql -U postgres
CREATE DATABASE fleetflow;
\q
```

### 2. Configure Backend

```bash
cd backend
copy .env.example .env  # Windows
# or: cp .env.example .env  # Mac/Linux
```

Edit `.env` and set your `DATABASE_URL`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/fleetflow?schema=public"
JWT_SECRET="your-secret-key"
PORT=3001
```

### 3. Setup Backend

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
node prisma/seed.js
npm run dev
```

API runs at **http://localhost:3001**.

### 4. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**. It proxies `/api` to the backend.

### 5. Login

**Default users (all password: `admin123`):**
- **Admin:** `admin@fleetflow.com` (fleet_manager)
- **Dispatcher:** `dispatcher@fleetflow.com` (dispatcher)
- **Safety Officer:** `safety@fleetflow.com` (safety_officer)
- **Financial Analyst:** `finance@fleetflow.com` (financial_analyst)

Or register via `POST /api/auth/register` with `email`, `password`, `name`, `role`.

## Project structure

```
Oddo/
├── backend/                 # Node.js + Express API
│   ├── prisma/
│   │   ├── schema.prisma    # DB models (Vehicle, Driver, Trip, etc.)
│   │   └── seed.js          # Demo user + sample data
│   └── src/
│       ├── server.js        # Express app
│       ├── middleware/
│       │   └── auth.js      # JWT auth
│       └── routes/
│           ├── auth.js      # Login, register, /me
│           ├── dashboard.js # KPIs
│           ├── vehicles.js
│           ├── drivers.js
│           ├── trips.js
│           ├── maintenance.js
│           ├── expenses.js
│           ├── fuelLogs.js
│           └── reports.js
│
├── frontend/                # React (Vite)
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx          # Routes
│   │   ├── index.css        # Global CSS variables & base
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   └── Layout.css
│   │   └── pages/
│   │       ├── Login.jsx
│   │       ├── Dashboard.jsx   # Command Center KPIs
│   │       ├── Vehicles.jsx
│   │       ├── Drivers.jsx
│   │       ├── Trips.jsx
│   │       ├── Maintenance.jsx
│   │       ├── Expenses.jsx
│   │       ├── Reports.jsx
│   │       └── *.css
│   └── vite.config.js       # Proxy /api → backend
│
└── fleetflow/               # (Optional) Odoo module from earlier
```

## Changing User Roles

See `backend/CHANGE-ROLES.md` for detailed instructions.

**Quick SQL method:**
```sql
psql -U postgres -d fleetflow
UPDATE "User" SET role = 'dispatcher' WHERE email = 'admin@fleetflow.com';
```

**Via API:**
```bash
PATCH /api/auth/users/:userId/role
Body: { "role": "dispatcher" }
```

---

## Features (aligned with your PDF)

| Page / Area        | Tech in this repo                          |
|--------------------|--------------------------------------------|
| Login & RBAC       | JWT, `AuthContext`, role in token          |
| Command Center     | Dashboard KPIs (Active Fleet, Maintenance, Utilization, Pending Cargo) |
| Vehicle Registry   | CRUD, filters (type, status, region), status pills |
| Trip Dispatcher    | Create trip (vehicle + driver), cargo ≤ capacity, Draft → Dispatched → Completed / Cancelled |
| Maintenance        | Service logs; vehicle status → In Shop when log added |
| Expense & Fuel     | Expense list + form; Fuel Log API ready (add Fuel Logs page if needed) |
| Driver profiles    | License expiry, status (On Duty / Off Duty / Suspended) |
| Reports            | Financial by vehicle, Completed trips, CSV export      |

## Tech summary

- **Frontend:** HTML, CSS, JavaScript (React 18, React Router 6, Vite).
- **Backend:** JavaScript (Node 18+, Express, Prisma, PostgreSQL).
- **Database:** PostgreSQL (can switch to MongoDB if needed).
- **Auth:** JWT; role-based access control.
- **Seed Data:** Comprehensive sample data (users, vehicles, drivers, trips, maintenance, expenses, fuel logs).

No XML: everything is HTML/CSS/JS + Node.

---

## Database Options

- **PostgreSQL** (current) - Recommended, works great with Prisma
- **MongoDB** - Available, requires schema changes (see `DATABASE-SETUP.md`)

The seed script creates:
- 4 users (admin, dispatcher, safety officer, financial analyst)
- 6 vehicles (vans, trucks, bikes)
- 5 drivers
- 4 trips (draft, dispatched, completed)
- 3 maintenance logs
- 3 expenses
- 4 fuel logs
=======
# Odoo-Project
This repository create for project submission
>>>>>>> c199761f8243b5bda284127ef14654ce90da65cb
