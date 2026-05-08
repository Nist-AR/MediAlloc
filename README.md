# MediAlloc — Healthcare Resource Allocation

A full-stack web application that uses a **Greedy Algorithm** to allocate limited medical resources to high-risk healthcare zones during emergencies (pandemics, outbreaks, disasters).

Built for a **DAA (Design and Analysis of Algorithms)** university project.

---

## Algorithm

**Risk Score Formula:**

```
Risk Score = (Infection Rate × 0.4) + (Mortality Rate × 0.3)
           + (Population Density Normalized × 0.2) + (Hospital Shortage × 0.1)
```

**Time Complexity: O(n log n)** — dominated by the sort step.

**Steps:**
1. Calculate a weighted risk score for each zone
2. Sort zones descending by risk score — O(n log n)
3. Iterate through sorted zones; allocate `min(requested, remaining stock)` per resource type
4. Deduct from remaining stock after each allocation
5. Persist results with per-step trace

---

## Tech Stack

| Layer    | Technology                                    |
|----------|-----------------------------------------------|
| Frontend | React 18 + Vite, Tailwind CSS, Framer Motion, Recharts, Axios |
| Backend  | Node.js, Express.js                           |
| Database | MongoDB + Mongoose                            |
| Auth     | JWT + bcrypt                                  |
| Maps     | Leaflet.js (react-leaflet)                    |

---

## Setup & Running

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)

### 1. Clone and configure

```bash
git clone <repo-url>
cd healthcare-allocation
cp .env.example server/.env
```

Edit `server/.env`:
```env
MONGO_URI=mongodb://localhost:27017/healthcare-allocation
JWT_SECRET=change_this_to_a_random_secret
PORT=5000
```

### 2. Terminal 1 — Backend

```bash
cd server
npm install
node seed.js        # Seeds 10 zones, 5 resources, and demo user
npm run dev         # Starts on http://localhost:5000
```

### 3. Terminal 2 — Frontend

```bash
cd client
npm install
npm run dev         # Starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Demo Login

```
Email:    demo@healthcare.gov.in
Password: demo1234
```

Or click **"Continue as Demo User"** on the login page.

---

## Features

| Page         | Description |
|--------------|-------------|
| Landing      | Project overview, algorithm info, CTA |
| Login / Register | JWT auth with demo login |
| Dashboard    | Stat cards, bar/pie/line charts, recent allocation history |
| Zones        | Full CRUD with search & filter by emergency level |
| Resources    | Inventory management with live allocated/remaining tracking |
| Allocate     | Run greedy algorithm, step-by-step trace, results table |
| Heatmap      | Leaflet.js map of India with color-coded risk circles |
| Simulate     | Sliders to adjust infection rate, bed capacity; before/after comparison |

---

## Project Structure

```
healthcare-allocation/
├── client/                    React + Vite frontend
│   └── src/
│       ├── components/        Navbar, StatCard, ChartCard, PageLayout, ProtectedRoute
│       ├── context/           AuthContext (JWT state)
│       ├── pages/             Landing, Login, Register, Dashboard, Zones,
│       │                      Resources, Allocate, Heatmap, Simulate
│       ├── services/          api.js (Axios + JWT interceptor)
│       └── utils/             formatters, constants, clientAllocator
└── server/                    Express backend
    ├── controllers/           authController, zoneController, resourceController, allocationController
    ├── middleware/            auth.js (JWT verification)
    ├── models/                User, Zone, Resource, Allocation
    ├── routes/                auth, zones, resources, allocations, simulate
    ├── utils/                 greedyAllocator.js (core algorithm)
    ├── seed.js                Seeds DB with 10 Indian zones + 5 resource types
    └── server.js              Express app entry point
```
