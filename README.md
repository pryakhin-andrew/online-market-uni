# Gadgetarium

Full-stack online gadget store made with Next.js, Express and MongoDB.

The project has a storefront, cart and checkout flow, user profile, reviews, admin product management, moderator review page and realtime notifications through WebSocket.

## Links

- GitHub: `https://github.com/Kyronix-Systems/OnlineMarketNextjs`

If the project is not deployed yet, local links after setup are:

- frontend: `http://localhost:3000`
- backend API: `http://localhost:5001/api/v1`

## Stack

- Frontend: Next.js, React, Sass
- Backend: Node.js, Express, MongoDB, Mongoose
- Auth: JWT access and refresh tokens
- Realtime: WebSocket
- Uploads: UploadThing
- Tests: Jest, React Testing Library, Supertest

## Main features

- product catalog with category pages
- cart and checkout
- authentication and profile page
- reviews and ratings
- admin page for products
- moderator page for reviews
- roles: `user`, `moderator`, `admin`
- stock status in the UI
- realtime online users and notifications for staff

## Project structure

```text
backend-market/   Express API, MongoDB models, WebSocket server
front-market/     Next.js frontend
```

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/Kyronix-Systems/OnlineMarketNextjs.git
cd OnlineMarketNextjs
```

### 2. Install dependencies

```bash
npm --prefix backend-market install
npm --prefix front-market install
```

### 3. Create env files

Run these commands from the project root.

Backend:

```bash
cp backend-market/.env.example backend-market/.env
```

Frontend:

```bash
cp front-market/.env.example front-market/.env.local
```

Fill in the values before starting the app.

### 4. Start the backend

```bash
npm --prefix backend-market run dev
```

Backend runs on `http://localhost:5001`.

### 5. Start the frontend

Open a second terminal:

```bash
npm --prefix front-market run dev
```

Frontend runs on `http://localhost:3000`.

## Environment variables

### Backend: `backend-market/.env`

| Variable              | What it is for                                 |
| --------------------- | ---------------------------------------------- |
| `PORT`                | backend port, usually `5001`                   |
| `NODE_ENV`            | app environment, usually `development` locally |
| `MONGO_URI`           | MongoDB connection string                      |
| `DB_NAME`             | MongoDB database name                          |
| `JWT_SECRET`          | secret used to sign JWT tokens                 |
| `UPLOADTHING_TOKEN`   | token for image uploads                        |
| `SEED_ADMIN_EMAIL`    | optional email for the seed admin user         |
| `SEED_ADMIN_PASSWORD` | optional password for the seed admin user      |

### Frontend: `front-market/.env.local`

| Variable              | What it is for         |
| --------------------- | ---------------------- |
| `NEXT_PUBLIC_API_URL` | backend API base URL   |
| `NEXT_PUBLIC_WS_URL`  | optional WebSocket URL |

## Demo catalog

There is a seed script with products for the catalog:

```bash
npm --prefix backend-market run seed:catalog
```

To replace current demo products in the main categories:

```bash
npm --prefix backend-market run seed:catalog -- --replace
```

Use `--replace` carefully, because it removes existing products from the demo categories before importing new ones.

## Tests

Backend:

```bash
npm --prefix backend-market test
```

Frontend:

```bash
npm --prefix front-market test
```

At the moment the project has:

- 15 backend tests
- 15 frontend tests

## Roles

### User

- browse products
- add products to cart
- place orders
- write and manage own reviews

### Moderator

- see online users
- receive order notifications
- open the review moderation page
- delete user reviews
- upload and update product images

### Admin

- everything a moderator can do
- manage products
- see all realtime notifications
- manage order statuses

## Notes

- If MongoDB is not running or the env values are wrong, the backend will not start.
- Do not commit real `.env` files. Use `.env.example` as a template.
- If product quantity is `0`, the frontend shows that the product is out of stock and blocks checkout for it.
- WebSocket staff features are visible only for `moderator` and `admin`.
