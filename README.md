# EventHive API

A RESTful backend for an event management platform. Organizers can create events, and users can browse, search and book tickets. Built with **Node.js, Express, TypeScript and PostgreSQL**, with JWT-based authentication and role-based access control.

## Links

| Item        | URL                                       |
| ----------- | ----------------------------------------- |
| GitHub Repo | https://github.com/asikforge/event_hive.git |


| Item        | URL                                       |
| ----------- | ----------------------------------------- |
| Live Deployment | https://event-hive-gilt.vercel.app/ |


| Item        | URL                                       |
| ----------- | ----------------------------------------- |
| Interview Video |  https://drive.google.com/drive/folders/1h7mOyRxEAmguB3-LUwIeve3Y4T3iLa0-?usp=sharing |


## Tech Stack

- Node.js + Express
- TypeScript
- PostgreSQL (NeonDB)
- `pg` (node-postgres)
- `jsonwebtoken` (JWT auth)
- `bcryptjs` (password hashing)

## Project Structure

```
event_hive/
│
├── src/
│   ├── config/
│   │   ├── env.ts
│   │   └── db.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── error.middleware.ts
│   │   └── index.d.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.repository.ts
│   │   │
│   │   ├── event/
│   │   │   ├── event.route.ts
│   │   │   ├── event.controller.ts
│   │   │   ├── event.service.ts
│   │   │   └── event.repository.ts
│   │   │   └── event.interface.ts
│   │   │
│   │   └── booking/
│   │       ├── booking.route.ts
│   │       ├── booking.controller.ts
│   │       ├── booking.service.ts
│   │       └── booking.repository.ts
│   │       └── booking.interface.ts
│   │
│   ├── types/
│   │   └── types.ts

│   ├── utils/
│   │   └── AppError.ts
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

Layered architecture:

| Layer      | Responsibility                                   |
| ---------- | ------------------------------------------------ |
| Route      | Maps endpoint to controller, attaches middleware |
| Controller | Reads request, sends response                    |
| Service    | Validation and business logic                    |
| Repository | Database queries only                            |

## Setup Instructions

### 1. Clone and install

```bash
git clone https://github.com/asik247/event_hive.git
cd event_hive
npm install
```

### 2. Environment variables

Create a env variable -->See [`.env.example`](./.env.example) for the required environment variables.

```env
PORT=8000
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

### 3. Database tables

```sql
 CREATE TABLE IF NOT EXISTS users(
 id SERIAL UNIQUE PRIMARY KEY,
 name VARCHAR (100) NOT NULL,
 email VARCHAR (150) UNIQUE NOT NULL,
 password VARCHAR (255) NOT NULL,
 role VARCHAR (25) NOT NULL DEFAULT 'attendee'
  CHECK (role IN ('attendee','organizer')),
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

 CREATE TABLE IF NOT EXISTS events(
  id SERIAL UNIQUE PRIMARY KEY,
  title VARCHAR (255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR (100) NOT NULL,
  date TIMESTAMPTZ  NOT NULL,
  location TEXT NOT NULL,
  total_seats INT NOT NULL CHECK (total_seats > 0),
  available_seats INT NOT NULL CHECK (available_seats >= 0 AND available_seats <= total_seats ),
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  organizer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

 CREATE TABLE IF NOT EXISTS bookings(
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  attendee_id INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  tickets_booked INT NOT NULL CHECK (tickets_booked > 0),
total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
  status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
  CHECK (status IN ('confirmed', 'cancelled')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
```

### 4. Run the server

```bash
# development
npm run dev

# production
npm run build
npm start
```

## Response Format

**Success**

```json
{ "success": true, "message": "Operation description", "data": {} }
```

**Validation error**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

**Business-rule error** (`errors` is optional)

```json
{ "success": false, "message": "Insufficient available seats for this event" }
```

Stack traces and raw SQL errors are never exposed. Unexpected failures return `"Internal server error"`.

## HTTP Status Codes

| Status | Meaning                                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 200    | Successful GET, PATCH, DELETE                                                                                                                         |
| 201    | Successful POST that creates a resource                                                                                                               |
| 400    | Validation failure, invalid input, insufficient seats, event already passed, `total_seats` below tickets sold, deletion blocked by confirmed bookings |
| 401    | Missing, expired or invalid JWT token                                                                                                                 |
| 403    | Insufficient role, organizer booking own event, or modifying another user's resource                                                                  |
| 404    | Event or booking not found                                                                                                                            |
| 409    | Email already registered, or booking already cancelled                                                                                                |
| 500    | Internal server error                                                                                                                                 |

---

## API Documentation

Base URL: `/api/v1`

### 1. Signup

- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public

**Request Body:**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "secret123",
  "role": "organizer"
}
```

`role` is optional (`attendee` or `organizer`, default `attendee`).

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error Cases:** `400` validation failure · `409` email already registered

### 2. Login

- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public

**Request Body:**

```json
{ "email": "sarah@eventhive.com", "password": "secret123" }
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Error Cases:** `400` validation failure · `401` invalid email or password

### 3. Create Event

- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` role only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Request Body:**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

**Success Response (201 Created):** the created event, with `available_seats` equal to `total_seats` and `organizer_id` taken from the token.

**Error Cases:** `400` validation failure · `401` · `403` not an organizer

### 4. Get All Events (With Optional Search Query)

- **Endpoint:** `GET /api/v1/events` or `GET /api/v1/events?search=TypeScript`
- **Access:** Public

**Success Response (200 OK):** `data` is an array of events (empty array `[]` when nothing matches).

### 5. Get Single Event by ID

- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error Cases:** `400` invalid id · `404` event not found

### 6. Update Event

- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (organizer role who created the event; any other user gets 403)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`
- **Updatable fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one required)

**Request Body:**

```json
{ "title": "TypeScript Masterclass", "total_seats": 60 }
```

**Business Rule:** when `total_seats` is updated, `available_seats = new_total_seats - confirmed tickets sold`. If the result is negative, the request is rejected with `400`. Changing `price` only affects future bookings.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Error Cases:** `400` validation failure / empty body / total_seats below tickets sold · `401` · `403` not the owner · `404` event not found

### 7. Delete Event

- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (organizer role who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Business Rule:** deletion is blocked if the event has any `confirmed` bookings. Remaining `cancelled` bookings are removed together with the event (cascade delete).

**Success Response (200 OK):**

```json
{ "success": true, "message": "Event deleted successfully", "data": null }
```

**Error Cases:** `400` event has confirmed bookings · `401` · `403` not the owner · `404` event not found

### 8. Book Event Tickets

- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Request Body:**

```json
{ "event_id": 1, "tickets_booked": 2 }
```

**Business Rules:**

1. Event must exist (`404`).
2. An organizer cannot book their own event (`403`).
3. The event date must not have passed (`400`).
4. `available_seats` must be at least `tickets_booked` (`400`).
5. `total_price = event.price * tickets_booked`.
6. `available_seats` is decremented and the booking is inserted with status `confirmed`.

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Error Cases:** `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

### 9. Get User Bookings

- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (any authenticated user; returns only the bookings of `req.user.id`, newest first)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty list returns `200` with `"data": []`.

**Error Cases:** `401` missing/invalid token

### 10. Cancel Booking

- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (any authenticated user, attendee or organizer, who owns the booking)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Business Rules:**

1. Booking must exist (`404`) and belong to the caller (`403`).
2. An already `cancelled` booking returns `409`.
3. If the event date has passed, return `400`.
4. Status becomes `cancelled` and `tickets_booked` is added back to the event's `available_seats`.

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Error Cases:** `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

## Author

Md.Asik · mdasikur5893@gmail.com
