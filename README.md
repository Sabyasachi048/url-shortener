# URL Shortener

A small full-stack URL shortener built with TypeScript.

- **Backend:** Node.js + Express + TypeScript + SQLite
- **Frontend:** React + TypeScript + Vite
- **Database:** SQLite (persistent across restarts)

## Features

- Submit a long URL and get a short code (e.g., `abc123`).
- Click a short link to be redirected to the original URL.
- View a list of all created links.
- Links persist in a local SQLite database.

## Project structure

```
url-shortener/
├── backend/          # Express API + SQLite
│   ├── src/
│   │   ├── app.ts
│   │   ├── db.ts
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
| GET    | `/api/urls` | List all created links             |
| POST   | `/api/urls` | Create a short link for a long URL |
| GET    | `/:code`    | Redirect to the original URL       |

### Example

```bash
# Create a short link
curl -X POST http://localhost:3001/api/urls \
  -H "Content-Type: application/json" \
  -d '{"originalUrl":"https://example.com"}'

# Response
{
  "id": 1,
  "code": "abc123",
  "originalUrl": "https://example.com",
  "shortUrl": "http://localhost:3001/abc123",
  "createdAt": "2026-06-24T12:00:00.000Z"
}

# Use the short link
curl -I http://localhost:3001/abc123
# HTTP/1.1 301 Moved Permanently
# Location: https://example.com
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

Create a `.env` file in `backend/` to override these values.

## Notes

- Short codes are 6 characters from a base62 alphabet (`0-9`, `A-Z`, `a-z`).
- The generator retries on collisions automatically.
- Only `http:` and `https:` URLs are accepted.
