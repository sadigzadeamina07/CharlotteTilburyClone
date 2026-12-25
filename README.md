
# GlowBag API

Backend for a cosmetics online store (capstone project). Node.js, Express 5, TypeScript, PostgreSQL, Prisma 7, Zod 4, JWT, bcrypt, Vitest + supertest, Docker.

**Live URL:** `https://<your-service>.onrender.com`  
**API docs (Swagger UI):** `/docs`

## Features
- Auth: register / login (JWT), roles `USER` and `ADMIN`
- Categories, products (pagination + filter + sort), cart, wishlist
- Orders created from the cart inside one DB transaction
- Coupons (percent / fixed), admin order management
- Central error handler, one error format, Zod validation on every endpoint

## Data model
`User`, `Category`, `Product`, `CartItem`, `WishlistItem`, `Coupon`, `Order`, `OrderItem`
- one-to-many: Category → Product, User → Order, Order → OrderItem
- many-to-many: User ↔ Product through `CartItem` and `WishlistItem`

## Run locally
```bash
cd Backend
cp .env.example .env        # fill in values
npm install
npx prisma migrate dev
npm run dev
```
Server: `http://localhost:4000`, docs: `http://localhost:4000/docs`.

## Run with Docker Compose
```bash
cd Backend
docker compose up --build
```
Starts PostgreSQL and the API; migrations run automatically. API on `http://localhost:4000`.

## Environment variables
| Name | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | at least 16 characters |
| `JWT_EXPIRES_IN` | for example `7d` |
| `PORT` | default `4000` |
| `CLIENT_URL` | allowed CORS origin |

## Conventions
- Money is always an integer in cents (32.00$ = 3200).
- Single resource: `{ "data": ... }`
- List: `{ "data": [...], "page": 1, "limit": 10, "total": 42 }`
- Error: `{ "error": { "code": "NOT_FOUND", "message": "..." } }`

## Endpoints
| Method | Path | Access |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | public |
| GET / PATCH | `/auth/me` | user |
| POST | `/auth/change-password` | user |
| GET / POST | `/categories` | GET public, POST admin |
| GET / POST | `/products` | GET public, POST admin |
| GET / POST | `/cart` | user |
| PATCH / DELETE | `/cart/:id` | owner |
| GET / POST | `/wishlist` | user |
| DELETE | `/wishlist/:id` | owner |
| GET / POST | `/coupons` | admin |
| POST / GET | `/orders` | user |
| GET | `/orders/:id` | owner |
| PATCH | `/orders/:id/cancel` | owner |
| GET | `/admin/orders` | admin |
| PATCH | `/admin/orders/:id/pay` | admin |
| GET | `/health` | public |

## Business rules
- Password: 10+ characters, digit, upper and lower case letter, special character.
- Cart: one row per (user, product); adding again increases the quantity.
- Ownership: another user's resource always returns `404`.
- Order creation (single transaction): reserves stock with `updateMany where stock >= quantity`, stores price and address snapshots, clears the cart. Any failure rolls everything back.
- Shipping: free if subtotal >= 5000 cents, otherwise 599 cents.
- Coupon: unknown `404`; inactive, expired or below minimum subtotal `422`; usage limit reached `409`. `PERCENT` is rounded down, `FIXED` never exceeds the subtotal.
- Cancel: only `PENDING` orders; stock and coupon usage are restored. Paid or cancelled orders return `409`.

## Tests
```bash
npm test
```
Integration tests use a separate database (`.env.test`).

## Deploy (Render)
`render.yaml` in the repository root defines the web service and the PostgreSQL database.
1. Push the repository to GitHub.
2. Render → New → Blueprint → select the repository.
3. Set `CLIENT_URL` when asked. `JWT_SECRET` and `DATABASE_URL` are filled in automatically.
4. Open `https://<service>.onrender.com/health` and `/docs`.
