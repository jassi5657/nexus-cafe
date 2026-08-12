# NEXUS Gaming Cafe

Full-stack site for a gaming cafe: React + Vite frontend, Express + MySQL backend.

```
cafe/
├─ frontend/   React + Vite site (public pages, booking form, admin dashboard)
└─ server/     Express API + MySQL (games, bookings, admin auth)
```

## Running locally

Two servers, run in separate terminals:

```bash
# backend — http://localhost:4000
cd server
npm install
npm run dev

# frontend — http://localhost:5183 (proxies /api to the backend)
cd frontend
npm install
npm run dev -- --port 5183
```

See `server/.env.example` for the environment variables the backend needs (MySQL connection, JWT secret, admin credentials).
