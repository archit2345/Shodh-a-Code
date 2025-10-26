# Shodh-a-Code: Full-Stack Online Coding Contest Platform

Shodh-a-Code is a full-stack web platform for hosting, running, and judging coding contests in real time. It combines a NestJS REST API, a Next.js frontend, PostgreSQL persistence, and a Docker-backed code execution engine so every submission runs inside an isolated sandbox.

## Repository Layout

- backend/ - NestJS application with Prisma ORM, domain modules, and the Docker-based judge service.
- frontend/ - Next.js (React + TypeScript + Tailwind) client for browsing contests and creating new ones.
- docker-compose.yml - Single entry point that wires up PostgreSQL, the API, and the web client.
- docker-compose.prod.yml / docker-compose.override.yml - Environment-specific overrides.
- .env - Default environment variables consumed by both backend and frontend containers.

## Setup Instructions

### Prerequisites

- Docker Engine 23+ and the Docker Compose plugin (or the legacy docker-compose binary).
- Node.js 18+ and npm (optional, only required for local development without Docker).

### 1. Clone the repository

bash
git clone https://github.com/<your-username>/shodh-a-code.git
cd shodh-a-code

### 2. Configure environment variables

- A ready-to-edit .env file is already checked in. Review it and adjust any values (database password, JWT secret, hostnames) before you launch the stack.
- Key variables:
  - DATABASE_URL for Prisma/PostgreSQL connectivity.
  - NEXT_PUBLIC_API_URL so the frontend can reach the API (defaults to http://localhost:3001).

### 3. Bring up the full stack with Docker Compose

bash
docker compose up --build

This command builds the backend and frontend images, provisions PostgreSQL with a persistent volume, and exposes:

- API at http://localhost:3001
- Swagger UI at http://localhost:3001/api
- Frontend at http://localhost:3000

Keep the stack running in one terminal; Compose will stream logs for every service.

### 4. Apply database migrations (and optional seed data)

Run these commands in a new terminal once the containers are healthy:
bash
docker compose exec backend npx prisma migrate deploy

# Optional: preload demo contests, problems, and test cases

docker compose exec backend npm run prisma:seed

The migrations use the Prisma schema in backend/prisma/schema.prisma. The seed script inserts sample contests, users, and problems so the UI has data immediately.

### 5. Stop or reset the environment

- Stop the stack: docker compose down
- Stop and remove volumes (clears the database): docker compose down -v

### Optional: Run services without Docker

If you prefer to run everything directly on your machine:
bash
npm install
npm run dev

The dev script starts a local PostgreSQL container plus npm run start:dev (NestJS) and npm run dev (Next.js). Export NEXT_PUBLIC_API_URL=http://localhost:3001 in your shell so the frontend can reach the API.

## API Design

All endpoints are served from http://localhost:3001 and documented via Swagger at /api. Responses are JSON and include nested relations where helpful (for example, contest problems or submission owners).

### Contests

| Method | Path                      | Description                                                 | Request Body                                                                                                                                                                              | Response                                                                               |
| ------ | ------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| POST   | /contests                 | Create a new contest.                                       | json { "title": "...", "description": "...", "startTime": "2025-10-26T09:00:00Z", "endTime": "2025-10-26T12:00:00Z" }                                                                     | The persisted contest object with IDs and timestamps.                                  |
| GET    | /contests                 | List contests with problem counts and participation totals. | None                                                                                                                                                                                      | Array of contests including problems, \_count.participations, and scheduling metadata. |
| GET    | /contests/:id             | Fetch a single contest with problems and registered users.  | None                                                                                                                                                                                      | Contest object with problems, nested testCases, and participations.                    |
| POST   | /contests/:id/problems    | Add a problem (and test cases) to a contest.                | json { "title": "...", "description": "...", "difficulty": "MEDIUM", "timeLimit": 1000, "memoryLimit": 128, "testCases": [{ "input": "1 2", "expectedOutput": "3", "isHidden": false }] } | The created problem including generated test case IDs.                                 |
| POST   | /contests/:id/join        | Register a user for a contest.                              | json { "userId": "<uuid>" }                                                                                                                                                               | Participation record with linked user and contest.                                     |
| GET    | /contests/:id/leaderboard | Calculate standings using accepted submissions.             | None                                                                                                                                                                                      | Array sorted by solvedCount then totalTime.                                            |

### Submissions

- POST /submissions  
  Request:
  json
  {
  "contestId": "<uuid>",
  "problemId": "<uuid>",
  "userId": "<uuid>",
  "language": "python",
  "code": "print(sum(map(int, input().split())))"
  }

  Response: submission record immediately stored with status: "Pending". The judge service updates status, executionTime, and memoryUsed after running all test cases.

- GET /submissions/:id - Fetch a single submission (includes user, problem, and contest).
- GET /submissions?contestId=... - List recent submissions in a contest.
- GET /submissions?userId=... - List recent submissions by a user.

### Users

- POST /users - Upserts a user by username; returns the existing record if the username already exists.
- GET /users - List users.
- GET /users/:id - Get a single user profile.

### Status codes and error handling

- Validation failures return 400.
- Unknown entities (contestId, problemId, etc.) return 404 or an error payload with message.
- Server or judge failures return 500 with details in the payload (also logged in the backend container).

## Design Choices & Justification

- _Backend service structure_  
  Each domain (contests, submissions, users, judge) lives in its own NestJS module. Controllers stay thin, services encapsulate orchestration, and Prisma handles data access so we gain input validation (DTOs plus class-validator) and consistent transaction boundaries. The judge service is isolated but injectable, which makes it easier to swap implementations (for example, a queue-based worker) without touching controllers.

- _Code execution strategy_  
  JudgeService wraps Docker via Dockerode to spin up throwaway containers per submission. This isolates user code, enforces CPU, memory, and time limits, and allows multiple languages (python, javascript, cpp) without bloating the API container itself. The trade-off is the need to mount the host Docker socket into the backend container, which requires careful operational hardening in production.

- _Frontend state management_  
  The Next.js app sticks to React hooks (useState, useEffect, useMemo) and derived memoized values for categorising contests. Given the current UX is mostly read-only dashboards plus single-screen forms, introducing Redux or Zustand would add ceremony without benefits. This lean setup keeps hydration fast and defers a global cache layer until we truly need optimistic updates.

- _Docker orchestration trade-offs_  
  docker-compose.yml keeps onboarding simple: one command builds every image, provisions PostgreSQL, and links services with the right environment variables. The backend container mounts /var/run/docker.sock so it can start throwaway sandboxes on the host; this was the trickiest part because it introduces privilege considerations. For local development we accept the trade-off, but in production we plan to replace it with a dedicated worker pool or a Docker API proxy with tighter permissions.

## Troubleshooting

- Ensure Docker Desktop or the Docker daemon is running before docker compose up --build.
- If migrations fail, delete the postgres_data volume with docker compose down -v and try again.
- When changing NEXT_PUBLIC_API_URL, rebuild the frontend: docker compose up --build frontend.
- Tail logs with docker compose logs -f backend or docker compose logs -f frontend.
