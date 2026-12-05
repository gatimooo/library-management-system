# Library Management System

NestJS + Prisma + PostgreSQL (Neon) backend for a library book catalog.

## Setup

```bash
cd api
npm install
cp .env.example .env      # then put your real DATABASE_URL in .env
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

## Schema Decisions

**Why Book references Genre instead of embedding it**

Each `Book` stores a `genreId` foreign key pointing to a row in the `Genre`
table, rather than copying the genre's data into every book record.

- **Single source of truth:** a genre's name or description lives in one row.
  Renaming "Sci-Fi" to "Science Fiction" is one update, not an update across
  hundreds of books.
- **No duplication or drift:** embedding would let the same genre be spelled
  differently on different books ("Fantasy", "fantasy", "Fantasy ").
- **Integrity enforced by the database:** the foreign key means a book cannot
  point to a genre that doesn't exist.
- **Queryable both ways:** relations let us efficiently list all books in a
  genre, or fetch a book with its genre via `include`.
- **Genres are shared, reusable entities** with their own lifecycle, so they
  are a natural separate model rather than part of a book.

**Other decisions**

- `Role` is an enum (`PATRON`, `LIBRARIAN`), so invalid roles are rejected by
  the database. It defaults to `PATRON`, the least-privileged option.
- `Review` links `Book` and `User` with `@@unique([bookId, userId])`, so each
  user can review a book only once.

## Prisma vs. a document database

Coming from a document database like MongoDB, the biggest difference was that
the structure has to be defined up front and changed through migrations. In a
document DB I could have embedded the genre in each book and changed the shape
later. With Prisma, the schema is the source of truth and relations are
enforced for me, which felt stricter but safer.

## API (Week 2)

Seeded accounts: librarian@library.test / Librarian123!, patron@library.test / Patron123!

Auth: POST /auth/register (always creates a PATRON), POST /auth/login (returns a JWT).

Genres: GET /genres, GET /genres/:id, POST, PATCH, DELETE (writes need LIBRARIAN).

Books: GET /books?genreId=&search=&page=&limit= (public), GET /books/:id,
POST, PATCH, DELETE (need LIBRARIAN). Send the token as "Authorization: Bearer <token>".

A Postman collection with every endpoint is in docs/postman_collection.json.

## Frontend (Week 3)

React + Vite + Tailwind catalog in `client/`. Copy `client/.env.example` to
`client/.env` and set `VITE_API_URL` to your API. Run with
`cd client && npm install && npm run dev` (API must be running on port 3000).
Features: book grid, genre filter, debounced search, pagination, book detail page.

## Week 4: State, auth and protected routes

- `ReadingListContext` (Context + `useReducer`): add / update status / remove / clear,
  persisted to `localStorage` so the list survives a refresh.
- `AuthContext`: stores the JWT from `/auth/login` and `/auth/register` in `localStorage`
  and sends it as a Bearer token on every request.
- `ProtectedRoute`: redirects to `/login` when there is no token. This is a UX convenience
  only; the NestJS `JwtAuthGuard` is the real security boundary.
- Space booking form UI at `/book-space` (backend arrives next week).

## Week 5: Borrow requests, bookings and fines

- **Borrow lifecycle:** REQUESTED -> APPROVED -> BORROWED -> RETURNED (or CANCELLED; late
  BORROWED requests become OVERDUE). Illegal status jumps return 409. `bookTitle` and
  `bookAuthor` are snapshotted onto each request so history survives catalog edits.
- **Fines:** computed on the server by `calculateFine` (`api/src/borrow-requests/fine-calculator.ts`)
  from the stored due date when a book is returned. Any client-sent `fineAmount` is ignored.
  Unit tests: `cd api && npm test`.
- **Bookings:** `POST /bookings` rejects overlapping CONFIRMED bookings for the same space
  with 409 (existing start < new end AND existing end > new start).
- **Endpoints:** `POST /borrow-requests`, `GET /borrow-requests/mine`, `PATCH /borrow-requests/:id`
  (librarian), `POST /bookings`, `GET /bookings/mine`, `GET /spaces`, and librarian-only
  `GET /admin/borrow-requests`, `PATCH /admin/borrow-requests/:id`, `GET /admin/bookings`.
- After pulling this week's changes run `npx prisma migrate dev` and `npx prisma db seed`.

### Librarian (admin) routes

All require a LIBRARIAN token (`JwtAuthGuard` + `RolesGuard`):
`GET /borrow-requests`, `PATCH /borrow-requests/:id`, `GET /bookings`, and the
equivalent `GET /admin/borrow-requests`, `PATCH /admin/borrow-requests/:id`,
`GET /admin/bookings`. Patrons get 403.
