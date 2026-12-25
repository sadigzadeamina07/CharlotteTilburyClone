# Charlotte Tilbury Clone API

Backend for a cosmetics online store (capstone project, educational clone). Node.js, Express 5, TypeScript, PostgreSQL, Prisma 7, Zod 4, JWT, bcrypt, Vitest + supertest, Docker.

**Live API:** https://charlottetilburyclone.onrender.com
**API docs (Swagger UI):** https://charlottetilburyclone.onrender.com/docs
**Health check:** https://charlottetilburyclone.onrender.com/health

The free Render plan sleeps when idle, so the first request can take about a minute.

## Features
- Auth: register / login (JWT), roles `USER` and `ADMIN`
- Categories, products (search + filter + sort + pagination, image upload), cart, wishlist
- Orders created from the cart inside one DB transaction, simulated payment
- Coupons (percent / fixed) with preview, loyalty coins and tiers
- Saved addresses, beauty profile, admin order management
- Rate limit on auth endpoints
- Zod validation, central error handler, one error format

## Data model
`User`, `Category`, `Product`, `CartItem`, `WishlistItem`, `Coupon`, `Order`, `OrderItem`, `Address`, `BeautyProfile`, `LoyaltyTransaction`
- one-to-many: Category → Product, User → Order, Order → OrderItem
- many-to-many: User ↔ Product through `CartItem` and `WishlistItem`
- one-to-one: User ↔ BeautyProfile

## Run locally
```bash
cd Backend
cp .env.example .env        # fill in values
npm install
npx prisma migrate dev
npx prisma generate
npm run seed                # optional demo data
npm run dev
```
Server: `http://localhost:4000`, docs: `http://localhost:4000/docs`.

## Run with Docker Compose
Add `DB_PASSWORD` and `JWT_SECRET` to `Backend/.env`, then:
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
| `JWT_EXPIRES_IN` | default `7d` |
| `PORT` | default `4000` |
| `CLIENT_URL` | allowed CORS origin, default `http://localhost:5173` |
| `DB_PASSWORD` | Docker Compose only |

## Conventions
- Money is always an integer in minor units (cents).
- Single resource: `{ "data": ... }`
- List: `{ "data": [...], "page": 1, "limit": 10, "total": 42 }`
- Error: `{ "error": { "code": "NOT_FOUND", "message": "..." } }`

## Endpoints
| Method | Path | Access |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | public |
| GET, PATCH | `/auth/me` | user |
| POST | `/auth/change-password` | user |
| GET | `/categories` | public |
| POST | `/categories` | admin |
| PATCH, DELETE | `/categories/:id` | admin |
| GET | `/products`, `/products/:id` | public |
| POST | `/products` | admin |
| PATCH, DELETE | `/products/:id` | admin |
| POST | `/products/:id/image` | admin |
| GET, POST | `/cart` | user |
| PATCH, DELETE | `/cart/:id` | owner |
| GET, POST | `/wishlist` | user |
| DELETE | `/wishlist/:id` | owner |
| GET | `/coupons/preview?code=` | user |
| GET, POST | `/coupons` | admin |
| GET, POST | `/orders` | user |
| GET | `/orders/:id` | owner |
| POST | `/orders/:id/pay`, `/orders/:id/cancel` | owner |
| GET | `/admin/orders` | admin |
| PATCH | `/admin/orders/:id/pay` | admin |
| GET, POST | `/addresses` | user |
| PATCH, DELETE | `/addresses/:id` | owner |
| GET, PUT, DELETE | `/beauty-profile` | user |
| GET | `/loyalty`, `/loyalty/transactions` | user |
| GET | `/health`, `/docs`, `/docs.json` | public |

## Business rules
- **Password:** 10+ characters with a digit, upper and lower case letter and special character.
- **Rate limit:** 10 attempts per 15 minutes on register, login and change-password (`429`).
- **Ownership:** another user's resource returns `404`.
- **Product:** a product used in an order cannot be deleted (`409`). Image: JPEG, PNG or WebP, max 2 MB.
- **Order** (single transaction): needs `shippingAddress` or `addressId`, reserves stock atomically (`409` if not enough), stores price and address snapshots, clears the cart. Any failure rolls everything back.
- **Shipping:** free if subtotal >= 5000 or the user is SILVER or ROSE_GOLD, otherwise 599.
- **Payment:** simulated, moves the order from `PENDING` to `PAID`.
- **Coupon:** unknown `404`; inactive, expired or below minimum subtotal `422`; usage limit reached `409`. `PERCENT` is rounded down, `FIXED` never exceeds the subtotal.
- **Loyalty:** 1 coin per 100 minor units paid. 150 coins = 500 off, 300 coins = 1000 off. Tiers by paid orders in the last 365 days: SILVER >= 15000, ROSE_GOLD >= 40000.
- **Cancel:** only `PENDING` orders (`409` otherwise); stock, coupon usage and redeemed coins are restored.

## Tests
```bash
npm test
```
Integration tests use a separate database (`.env.test`).

## Deploy (Render)
1. Create a PostgreSQL database and a Web Service from the GitHub repository.
2. Root Directory: `Backend`
3. Build: `npm install --include=dev && npm run build`
4. Start: `npx prisma migrate deploy && npm start`
5. Set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`.
