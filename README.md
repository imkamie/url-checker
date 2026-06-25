# URL Checker

Fullstack application for asynchronous URL checking.

## Tech stack

### Backend
- Node.js
- TypeScript
- Express
- In-memory storage

### Frontend
- React
- TypeScript
- Zustand
- Vite

## Features

- Create URL checking jobs
- Run URL checks asynchronously in the background
- Check URLs using HTTP HEAD requests
- Limit concurrency to 5 requests per job
- Add random delay before saving each result
- View jobs list
- View detailed job progress
- Cancel jobs
- Poll active job status from the frontend

## Run locally

### Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs on:

```
http://localhost:3000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```
http://localhost:5173
```

## Environment variables

### Backend

Create `backend/.env` if needed:

```
PORT=3000
```

### Frontend

Create `frontend/.env` if needed:

```
VITE_API_URL=http://localhost:3000/api
```

## Run with Docker

```bash
docker compose up --build
```

Then open:

```
http://localhost:5173
```

## API

### Create job

```http
POST /api/jobs
```

Request:

```json
{
  "urls": ["https://example.com"]
}
```

Response:

```json
{
  "jobId": "..."
}
```

### Get jobs

```http
GET /api/jobs
```

### Get job details

```http
GET /api/jobs/:id
```

### Cancel job

```http
DELETE /api/jobs/:id
```

## Notes

All data is stored in memory, so jobs are reset after backend restart.