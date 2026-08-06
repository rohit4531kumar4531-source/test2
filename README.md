# Events API

A Node.js + Express REST API for managing events, using **Prisma ORM v6** and **PostgreSQL** (works with either **Supabase** or **Neon**).

## Features

- `POST /events` — create an event (requires API key, validated)
- `GET /events` — list all events
- `GET /events?location=Jamshedpur` — filter events by location (case-insensitive)
- `GET /events/:id` — get a single event by id
- API-key authentication middleware on write operations
- Centralized error handling with consistent JSON responses and correct HTTP status codes

## Tech Stack

- Node.js, Express 4
- Prisma ORM 6
- PostgreSQL (Supabase or Neon)

## Project Structure

```
events-api/
├── prisma/
│   └── schema.prisma        # Event model + datasource
├── src/
│   ├── controllers/
│   │   └── eventsController.js
│   ├── lib/
│   │   └── prisma.js        # shared PrismaClient instance
│   ├── middleware/
│   │   ├── auth.js          # x-api-key auth middleware
│   │   ├── errorHandler.js  # AppError, 404 + central error handler
│   │   └── validateEvent.js # request body validation
│   ├── routes/
│   │   └── events.js
│   ├── app.js                # express app + middleware wiring
│   └── server.js              # entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Data Model

```prisma
model Event {
  id        Int      @id @default(autoincrement())
  title     String
  location  String
  eventDate DateTime
  organizer String
  createdAt DateTime @default(now())
}
```

## Setup Instructions

### 1. Clone and install dependencies

```bash
git clone https://github.com/<your-username>/events-api.git
cd events-api
npm install
```

### 2. Create a PostgreSQL database

**Supabase (used in this project)**
1. Create a project at https://supabase.com
2. Go to Project Settings → Database → Connection string. Supabase gives you a few variants — grab **two**:
   - **Transaction pooler** (port `6543`) → used as `DATABASE_URL`, for normal app queries.
   - **Session pooler / direct connection** (port `5432`) → used as `DIRECT_URL`, needed for `prisma migrate` to work reliably (migrations don't run well through the transaction pooler).

**Neon (alternative)**
1. Create a project at https://neon.tech
2. Copy the connection string shown on the dashboard (already includes `?sslmode=require`). You can use the same value for both `DATABASE_URL` and `DIRECT_URL`.

### 3. Configure environment variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres"
PORT=5000
API_KEY="supersecret-api-key"
```

> Both URLs, and the password, are visible on the Supabase Connection string page — just pick the pooler port for one and the direct/session port for the other.

### 4. Run Prisma migration

This creates the `Event` table in your database and generates the Prisma client.

```bash
npx prisma migrate dev --name init
```

### 5. Start the server

```bash
npm run dev     # with nodemon, auto-restart
# or
npm start        # plain node
```

The API will be available at `http://localhost:5000`.

## API Reference

### Create an event

```
POST /events
Headers: x-api-key: <API_KEY>, Content-Type: application/json
```

```json
{
  "title": "Tech Fest 2026",
  "location": "Jamshedpur",
  "eventDate": "2026-09-15T10:00:00Z",
  "organizer": "ARKA JAIN University"
}
```

- `201 Created` — event created, returns the event object
- `400 Bad Request` — missing/invalid fields
- `401 Unauthorized` — missing `x-api-key` header
- `403 Forbidden` — invalid `x-api-key`

### List events

```
GET /events
GET /events?location=Jamshedpur
```

- `200 OK` — returns `{ success, count, data: [...] }`

### Get one event

```
GET /events/:id
```

- `200 OK` — returns the event
- `400 Bad Request` — `id` is not a positive integer
- `404 Not Found` — no event with that id

## Example curl commands

```bash
# Create
curl -X POST http://localhost:5000/events \
  -H "Content-Type: application/json" \
  -H "x-api-key: supersecret-api-key" \
  -d '{"title":"Tech Fest 2026","location":"Jamshedpur","eventDate":"2026-09-15T10:00:00Z","organizer":"ARKA JAIN University"}'

# List all
curl http://localhost:5000/events

# Filter by location
curl "http://localhost:5000/events?location=Jamshedpur"

# Get by id
curl http://localhost:5000/events/1
```

## Pushing this project to a public GitHub repository

If you're starting from these files locally:

```bash
cd events-api
git init
git add .
git commit -m "Initial commit: Events API with Express, Prisma 6, PostgreSQL"
git branch -M main
git remote add origin https://github.com/<your-username>/events-api.git
git push -u origin main
```

Make sure the repository visibility is set to **Public** when you create it on GitHub (or run `gh repo create events-api --public --source=. --push` if you use the GitHub CLI). Double-check `.env` is **not** committed — it's already excluded via `.gitignore`.

## License

MIT
