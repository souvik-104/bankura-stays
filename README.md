# Bankura Stays — MERN Stack Hotel Directory & Booking Platform

A full-stack **MERN (MongoDB, Express.js, React, Node.js)** web application showcasing real hotels, heritage lodges, WBTDCL tourism properties, and forest eco-resorts across **Bankura District, West Bengal, India**.

## Regions Covered (22 Verified Properties)
- **Bankura Town** (6 stays) — Hotel Saptaparna, Hotel Saptarshi, Mayaban Village Hotel & Resort, Hotel Priyadarsini, Hotel Aheli & Restaurant, Hotel Rekha Palace
- **Bishnupur** (6 stays) — Bishnupur Tourism Property (WBTDCL), Hotel Annapurna, Hotel Laxmi Park, Monalisa Lodge, Udayan Hotel & Lodge, Lodge Meghamallar
- **Joypur Forest** (4 stays) — Hotel Sonar Bangla Joypur Forest, Banalata Hotel & Resort, Jyoti Resort, Titli Eco Resort
- **Mukutmanipur** (4 stays) — Peerless Resort Mukutmanipur, Aranyak Resort, Sonajhuri Prakriti Bhraman Kendra, Mili Resorts
- **Susunia & Biharinath Hills** (2 stays) — Hotel Sonar Bangla Susunia, Biharinath Eco Tourism Resort

## Tech Stack
- **Database**: MongoDB with Mongoose ODM (supports `MONGODB_URI` for local/Atlas, or **automatically falls back to an embedded `mongodb-memory-server` MongoDB instance** so the app runs out of the box with zero setup)
- **Backend**: Node.js + Express.js REST API (`server/`) with JWT authentication, `bcryptjs` password hashing, server-side Indian GST booking calculation, and MongoDB aggregation pipelines
- **Frontend**: React 19 + Vite + React Router v7 + Tailwind CSS v4 + Leaflet interactive district map + Lucide icons (`client/`)

## Project Structure
```text
bankura-stays/
├── package.json              # Root scripts (concurrently runs API + Web)
├── server/
│   ├── config/db.js          # MongoDB connection (external URI + embedded fallback)
│   ├── data/hotelsData.js    # 22 real Bankura hotels with coordinates & rooms
│   ├── middleware/auth.js    # JWT auth & role-based guards
│   ├── models/               # Mongoose schemas: Hotel, Booking, Review, User, Inquiry
│   ├── routes/               # Express routes: auth, hotels, bookings, inquiries, stats
│   ├── seed.js               # Standalone & auto database seeder
│   ├── server.js             # Express entry point
│   └── .env.example
└── client/
    ├── public/images/        # Local editorial Bankura resort & room imagery
    └── src/
        ├── components/       # Navbar, Footer, HotelCard, HotelMap, ListHotelModal
        ├── context/          # AuthContext (JWT state)
        ├── lib/api.js        # API client + INR/date helpers + region metadata
        └── pages/            # Home, Hotels, HotelDetail, Destinations, Bookings, Admin
```

## Quick Start
```bash
# 1. Install dependencies (root, server, client)
npm install
npm run install:all

# 2. (Optional) Configure external MongoDB Atlas or local mongod
# Copy server/.env.example to server/.env and set MONGODB_URI=...
# If skipped, the server automatically starts an embedded MongoDB instance.

# 3. Start both Backend (port 5000) and Frontend (port 5173)
npm run dev
```

Open **http://localhost:5173** in your browser.

### Production Build
```bash
npm run build
npm start
```
The Express server automatically serves `client/dist` alongside `/api/*` on `http://localhost:5000`.

## Demo Credentials
- **Admin Portal (`/admin`)**: `admin@bankurastays.in` / `admin123`
- **Sample Guest**: `guest@bankurastays.in` / `guest123`
- **Sample Booking Ref (`/bookings`)**: `BNK-JPR101`

## Key API Endpoints
- `GET /api/health` — Server + MongoDB mode status
- `GET /api/hotels` — Filter by `region`, `category`, `search`, `maxPrice`, `minRating`, `amenity`, `featured`, `sort`
- `GET /api/hotels/regions` — MongoDB aggregation stats per Bankura region
- `GET /api/hotels/:slug` — Full hotel details + guest reviews
- `POST /api/hotels/:id/reviews` — Add guest review & auto-recalculate hotel rating
- `POST /api/bookings` — Create booking with server-side nights & GST calculation
- `GET /api/bookings?email=...` or `?ref=...` — Lookup reservations
- `PATCH /api/bookings/:id/cancel` — Cancel a booking
- `POST /api/hotels` / `PUT /api/hotels/:id` / `DELETE /api/hotels/:id` — Admin hotel CRUD
- `GET /api/stats` — Admin MongoDB analytics dashboard
- `POST /api/inquiries` — Submit property listing request
