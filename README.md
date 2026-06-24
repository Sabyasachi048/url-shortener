# URL Shortener

A small full-stack URL shortener built with TypeScript.

- **Backend:** Node.js + Express + TypeScript + SQLite + Drizzle ORM
- **Frontend:** React + TypeScript + Vite
- **Database:** SQLite (persistent across restarts)

## Features

- Submit a long URL and get a short code (e.g., `abc123`).
- Links are scoped to the browser session (stored in `localStorage`), so each visitor only sees their own links.
- Duplicate URLs in the same session return the existing short code instead of creating a new database row.
- Links persist in a local SQLite database.

## Project structure

```
url-shortener/
├── backend/          # Express API + SQLite + Drizzle ORM
│   ├── src/
│   │   ├── app.ts
│   │   ├── db.ts
│   │   ├── schema.ts
│   │   ├── server.ts
│   │   ├── shortCode.ts
│   │   ├── validation.ts
│   │   └── app.test.ts
│   └── package.json
├── frontend/         # React + Vite UI
│   ├── src/
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   ├── components/
│   │   └── main.tsx
│   └── package.json
├── package.json      # Root workspace config
└── README.md
```

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- npm (comes with Node.js)

## Getting started

1. **Install dependencies**

    ```bash
    npm install
    ```

2. **Run in development mode**

    ```bash
    npm run dev
    ```

    This starts both the backend (`http://localhost:3001`) and the frontend (`http://localhost:5173`) concurrently.

3. **Open the app**

    Go to [http://localhost:5173](http://localhost:5173) in your browser.

## API endpoints

| Method | Endpoint    | Description                        |
| ------ | ----------- | ---------------------------------- |
| GET    | `/api/urls` | List links created in this session |
| POST   | `/api/urls` | Create a short link for a long URL |
| GET    | `/:code`    | Redirect to the original URL       |

### Session handling

The frontend generates a session ID and stores it in `localStorage`. Each visitor only sees links created during their own session. The same URL submitted twice in the same session returns the existing short code instead of creating a duplicate.

### Example

```bash
# Create a short link
SESSION_ID="my-session-$(openssl rand -hex 8)"
curl -X POST http://localhost:3001/api/urls \
  -H "Content-Type: application/json" \
  -d "{\"originalUrl\":\"https://example.com\",\"sessionId\":\"$SESSION_ID\"}"

# Response
{
  "id": 1,
  "code": "abc123",
  "originalUrl": "https://example.com",
  "createdAt": "2026-06-24T12:00:00.000Z"
}

# The frontend builds the public short URL from its own origin, e.g.
# http://localhost:5173/abc123

# List links for this session
curl "http://localhost:3001/api/urls?sessionId=$SESSION_ID"

# Use the short link
curl -I http://localhost:5173/abc123
# HTTP/1.1 301 Moved Permanently
# Location: https://example.com
```

## Database migrations

This project uses [Drizzle Kit](https://orm.drizzle.team/kit-docs/overview) for schema migrations.

### Generate a migration

After changing `backend/src/schema.ts`, run:

```bash
npm run db:generate -w backend
```

This creates a new SQL file under `backend/drizzle/`.

### Apply migrations

Migrations run automatically when the backend starts. To apply them manually:

```bash
npm run db:migrate -w backend
```

### Explore the database

```bash
npm run db:studio -w backend
```

## Production build

1. **Build both workspaces**

    ```bash
    npm run build
    ```

2. **Start the backend**

    ```bash
    npm run start
    ```

    The backend will serve on `http://localhost:3001`.

    The frontend build output is in `frontend/dist` and can be served by any static file server.

## Running tests

```bash
npm test
```

This runs the backend API tests using Vitest.

## Environment variables

| Variable         | Default                     | Description                             |
| ---------------- | --------------------------- | --------------------------------------- |
| `PORT`           | `3001`                      | Backend HTTP port                       |
| `DATABASE_PATH`  | `backend/data/links.sqlite` | Path to the SQLite database file        |
| `SHORT_BASE_URL` | `http://localhost:${PORT}`  | Base URL used when building short links |

Create a `.env` file in `backend/` to override these values. For example:

```env
DATABASE_PATH=./data/links.sqlite
PORT=3001
```

If you change the backend port, set `VITE_API_TARGET` in `frontend/.env` (or in your shell) so the Vite dev proxy can reach it:

```env
VITE_API_TARGET=http://localhost:3002
```

## Notes

- Short codes are 6 characters from a base62 alphabet (`0-9`, `A-Z`, `a-z`).
- The generator retries on collisions automatically.
- Only `http:` and `https:` URLs are accepted.
