# EventHive API

A RESTful backend for an event management platform. Organizers can create events, and users can browse and search them. Built with **Node.js, Express, TypeScript and PostgreSQL**, with JWT-based authentication and role-based access control.

## Links

<!-- | Item | URL |
|---|---|
| GitHub Repo | https://github.com/yourusername/eventhive-api |
| Live Deployment | https://eventhive-api.onrender.com |
| Interview Video | https://youtu.be/your-video-id | -->

## Tech Stack

- Node.js + Express
- TypeScript
- PostgreSQL (hosted on NeonDB / Supabase / Aiven)
- `pg` (node-postgres)
- `jsonwebtoken` (JWT auth)
- Deployed on Render / Railway / Vercel

## Project Structure

<!-- ```
src/
  config/          # env + database connection
  middleware/      # auth (JWT + role check), global error handler
  modules/
    auth/
    event/
      event.route.ts
      event.controller.ts
      event.service.ts
      event.repository.ts
  utils/           # AppError
  types/
  app.ts
  server.ts
``` -->

Layered architecture:

| Layer | Responsibility |
|---|---|
| Route | Maps endpoint to controller, attaches middleware |
| Controller | Reads request, sends response |
| Service | Validation and business logic |
| Repository | Database queries only |

## Setup Instructions

### 1. Clone and install

<!-- ```bash
git clone https://github.com/yourusername/eventhive-api.git
cd eventhive-api
npm install
``` -->

### 2. Environment variables

Create a `.env` file in the project root (see `.env.example`):

```env
PORT=8000
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

### 4. Run the server

```bash
# development
npm run dev

# production
npm run build
npm start
```

| Status | Meaning |
|---|---|
| 400 | Validation failure |
| 401 | Missing or invalid token |
| 403 | Caller does not have the required role |
| 404 | Resource not found |
| 409 | Email already registered |
| 500 | Internal server error |

---

## API Documentation

Base URL: `/api/v1`

### 1. Register

> TODO: add endpoint, request body and responses.

### 2. Login

> TODO: add endpoint, request body and responses.

### 3. Create Event

- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` role only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`

### 4. Get All Events (With Optional Search Query)

- **Endpoint:** `GET /api/v1/events` or `GET /api/v1/events?search=TypeScript`
- **Access:** Public

### 5. Get Single Event by ID

- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public

### 6. Update Event

- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (organizer role who created the event; any other user gets 403)

### 7. Delete Event

- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (organizer role who created the event)

### 8. Book Event Tickets

- **Endpoint:** `POST /api/v1/bookings`
- **Access:**  Protected (attendee or organizer)

### 9.Get User Bookings

- **Endpoint:** `GET /api/v1/bookings`
- **Access:**  Protected (any authenticated user; returns only the bookings of req.user.id, newest first)


### 10.Cancel Booking

- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:**  Protected (any authenticated user, attendee or organizer, who owns the booking)



## Author

Md.Asik · mdasikur5893@gmail.com