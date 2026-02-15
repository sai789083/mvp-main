# Smart Real-Time Bus Seat Availability – MVP

End-to-end prototype for **real-time bus seat availability** (DARB-style). All data is **simulated**; no real DARB APIs are used.

## What’s included

- **Backend (Node.js)**  
  - REST API for buses, routes, tap-in/tap-out  
  - WebSocket for live seat updates  
  - In-memory simulation (no DB required)

- **Frontend (React + Vite)**  
  - Live bus list with crowd level (Low / Medium / Full)  
  - Per-bus view with **Tap In** / **Tap Out** to simulate Hafilat card  
  - Real-time updates across tabs when someone “taps”  
  - Routes page (Abu Dhabi–style route names)

## Quick start

### 1. Backend

```bash
cd smart-bus-mvp/backend
npm install
npm start
```

API runs at **http://localhost:4000**.

### 2. Frontend (new terminal)

```bash
cd smart-bus-mvp/frontend
npm install
npm run dev
```

App runs at **http://localhost:3000**.  
Vite proxies `/api` and `/ws` to the backend.

### 3. Try it

1. Open **http://localhost:3000**  
2. Click a bus card  
3. Use **Tap In (Board)** and **Tap Out (Alight)**  
4. Open another tab or window: the list and bus detail update in real time (WebSocket + polling on detail page)

## API (simulated)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/routes` | List routes |
| GET | `/api/buses` | List all buses with seat count and crowd level |
| GET | `/api/buses/:id` | One bus |
| POST | `/api/buses/:id/tap-in` | Simulate passenger boarding |
| POST | `/api/buses/:id/tap-out` | Simulate passenger alighting |
| POST | `/api/reset` | Reset simulation to random initial state |

**WebSocket** `ws://localhost:4000/ws` (or via app at `ws://localhost:3000/ws` when using Vite):  
Server sends `{ type: 'buses', data: [...] }` whenever tap-in/tap-out happens.

## Crowd levels (rules)

- **Low:** &lt; 40% occupied  
- **Medium:** 40–75%  
- **Full:** 75–100%

## Tech stack

| Part      | Tech              |
|----------|--------------------|
| Backend  | Node.js, Express, `ws` |
| Frontend | React 18, Vite, React Router |
| Data     | In-memory (no DB)  |

## For your report / presentation

- **Problem:** DARB shows timings and location but not live seat availability.  
- **Solution:** Tap-in/tap-out (e.g. Hafilat) → central system → **Available seats = Total − Current passengers** → app shows Low/Medium/Full.  
- **This MVP:** Simulated buses and taps; same logic would apply with real card readers and ITC integration.

You can title the project:  
**“AI-Based Real-Time Seat Prediction System for DARB Public Transport – Abu Dhabi”** and mention that the current build is a prototype with simulated data, designed for future integration with DARB/ITC infrastructure.
