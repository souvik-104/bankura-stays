# Bankura Stays — MERN Stack Hotel Directory & Booking Platform

A full-stack **MERN (MongoDB, Express.js, React, Node.js)** web application showcasing real hotels, heritage lodges, WBTDCL tourism properties, and forest eco-resorts across **Bankura District, West Bengal, India**.

## Regions Covered (22 Verified Properties)

- **Bankura Town (6 stays)** — Hotel Saptaparna, Hotel Saptarshi, Mayaban Village Hotel & Resort, Hotel Priyadarsini, Hotel Aheli & Restaurant, Hotel Rekha Palace.
- **Bishnupur (6 stays)** — Bishnupur Tourism Property (WBTDCL), Hotel Annapurna, Hotel Laxmi Park, Monalisa Lodge, Udayan Hotel & Lodge, Lodge Meghamallar.
- **Joypur Forest (4 stays)** — Hotel Sonar Bangla Joypur Forest, Banalata Hotel & Resort, Jyoti Resort, Titli Eco Resort.
- **Mukutmanipur (4 stays)** — Peerless Resort Mukutmanipur, Aranyak Resort, Sonajhuri Prakriti Bhraman Kendra, Mili Resorts.
- **Susunia & Biharinath Hills (2 stays)** — Hotel Sonar Bangla Susunia, Biharinath Eco Tourism Resort.

## Tech Stack

- **Database:** MongoDB with Mongoose ODM (supports `MONGODB_URI` for local/Atlas, or automatically falls back to an embedded `mongodb-memory-server` MongoDB instance).
- **Backend:** Node.js + Express.js REST API (`server/`) with JWT authentication, `bcryptjs` password hashing, server-side Indian GST booking calculation, and MongoDB aggregation pipelines.
- **Frontend:** React 19 + Vite + React Router v7 + Tailwind CSS v4 + Leaflet interactive district map + Lucide icons (`client/`).

## Project Structure

```text
bankura-stays/
├── package.json
├── server/
│   ├── config/db.js
│   ├── data/hotelsData.js
│   ├── middleware/auth.js
│   ├── models/
│   ├── routes/
│   ├── seed.js
│   ├── server.js
│   └── .env.example
└── client/
    ├── public/images/
    └── src/
        ├── components/
        ├── context/
        ├── lib/api.js
        └── pages/
```

## Quick Start

### 1. Install Dependencies

```bash
npm install
npm run install:all
```

### 2. Configure MongoDB (Optional)

Copy `server/.env.example` to `server/.env` and configure `MONGODB_URI` for MongoDB Atlas or a local MongoDB instance.

If skipped, the server automatically starts an embedded MongoDB instance.

### 3. Start the Application

```bash
npm run dev
```

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

Open [**http://localhost:5173**](http://localhost:5173) in your browser.

## Production Build

```bash
npm run build
npm start
```

The Express server automatically serves `client/dist` alongside `/api/*` on `http://localhost:5000`.

## Demo Credentials

- **Admin Portal (`/admin`):** `admin@bankurastays.in` / `admin123`
- **Sample Guest:** `guest@bankurastays.in` / `guest123`
- **Sample Booking Reference (`/bookings`):** `BNK-JPR101`

## Key API Endpoints

| Method | Endpoint                   | Description                                                            |
| ------ | -------------------------- | ---------------------------------------------------------------------- |
| GET    | `/api/health`              | Server and MongoDB mode status                                         |
| GET    | `/api/hotels`              | Filter hotels by region, category, search, price, rating and amenities |
| GET    | `/api/hotels/regions`      | MongoDB aggregation statistics per region                              |
| GET    | `/api/hotels/:slug`        | Hotel details and guest reviews                                        |
| POST   | `/api/hotels/:id/reviews`  | Add guest review and recalculate hotel rating                          |
| POST   | `/api/bookings`            | Create booking with server-side nights and GST calculation             |
| GET    | `/api/bookings?email=...`  | Look up reservations by email                                          |
| GET    | `/api/bookings?ref=...`    | Look up reservations by reference                                      |
| PATCH  | `/api/bookings/:id/cancel` | Cancel a booking                                                       |
| POST   | `/api/hotels`              | Add a hotel (Admin)                                                    |
| PUT    | `/api/hotels/:id`          | Update a hotel (Admin)                                                 |
| DELETE | `/api/hotels/:id`          | Delete a hotel (Admin)                                                 |
| GET    | `/api/stats`               | Admin MongoDB analytics dashboard                                      |
| POST   | `/api/inquiries`           | Submit a property listing request                                      |

---

**Bankura Stays** — Discover and explore the beauty of Bankura, West Bengal.
