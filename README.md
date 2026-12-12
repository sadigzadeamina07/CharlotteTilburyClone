<div align="center">

<img src="https://i.pinimg.com/originals/cf/14/b4/cf14b4ec37f1e737190de6b343cb6ff4.gif" width="100%" height="220" alt="Charlotte Tilbury Clone banner" />

# ✧ Charlotte Tilbury Clone ✦

### *A luxury beauty e-commerce platform: React storefront + production-ready REST API* 🦢

<p>
  <img src="https://img.shields.io/badge/React_19-FF1493?style=for-the-badge&logo=react&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-DB7093?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-FF69B4?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/badge/Swiper-C71585?style=for-the-badge&logo=swiper&logoColor=white" />
</p>
<p>
  <img src="https://img.shields.io/badge/Node.js_&_Express_5-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Prisma_7-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/Zod_4-3E67B1?style=for-the-badge&logo=zod&logoColor=white" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" />
</p>

<p>
  <a href="https://charlotte-tilbury-clone.vercel.app"><b>🌸 Live Store</b></a> &nbsp;·&nbsp;
  <a href="https://charlottetilburyclone.onrender.com/docs"><b>📖 API Docs (Swagger)</b></a> &nbsp;·&nbsp;
  <a href="https://charlottetilburyclone.onrender.com/health"><b>💗 Health</b></a>
</p>

<sub>Educational capstone project, inspired by Charlotte Tilbury. Not affiliated with the brand.</sub>

</div>

---

## 🔗 Links

| | |
|---|---|
| 🛍️ **Frontend (Vercel)** | https://charlotte-tilbury-clone.vercel.app |
| ⚙️ **Live API (Render)** | https://charlottetilburyclone.onrender.com |
| 📖 **Swagger / OpenAPI** | https://charlottetilburyclone.onrender.com/docs |
| 💗 **Health check** | https://charlottetilburyclone.onrender.com/health |

> 💤 The API runs on a free Render instance. After inactivity the **first request can take up to ~50 seconds** while the service wakes up.

---

## 📑 Table of contents

- [Overview](#-overview)
- [Features](#-features)
- [Architecture](#-architecture)
- [Quick start](#-quick-start)
- [Run with Docker](#-run-with-docker)
- [Tests](#-tests)
- [API overview](#-api-overview)
- [Business rules](#-business-rules)
- [Error format](#-error-format)
- [Environment variables](#-environment-variables)
- [Data model](#-data-model-er-diagram)
- [Deployment](#-deployment)
- [Azərbaycanca qısa icmal](#-azərbaycanca-qısa-icmal)

---

## ✨ Overview

A full-stack beauty store: an elegant, responsive **React** storefront (sliders, wishlist, cart drawer, search, account sidebar) backed by a **TypeScript REST API** with JWT auth, orders handled in database transactions, a loyalty program with coins and tiers, coupons, saved addresses, beauty profiles and product image uploads.

```
Browser (React + Vite)  ──►  Express API  ──►  Prisma  ──►  PostgreSQL
      Vercel                  Render                         Render
```

---

## 💄 Features

### Storefront
- 🪞 **Premium UI/UX**: refined layout with smooth Swiper sliders and animations
- 💄 **Dynamic categories**: makeup, skincare, foundation, best sellers, trending
- 💌 **Wishlist & cart drawer**, product search, account sidebar (login / create account)
- ⚡ **Modern stack**: React 19, Vite, Tailwind CSS, Context API

### API
- 🔐 **Auth**: register, login, profile, change password; roles `USER` / `ADMIN`; bcrypt hashes; the same error for a wrong email or password
- 🛒 **Cart & wishlist** per user; ownership checks return `404` for other people's resources
- 📦 **Orders**: created from the cart in a single transaction; price & address snapshots; `PENDING → PAID / CANCELLED`
- 🎟️ **Coupons** (`PERCENT` / `FIXED`): expiry, minimum subtotal, usage limits
- 🪙 **Loyalty coins & tiers**: earn on payment, redeem for discounts, `SILVER` / `ROSE_GOLD` free shipping
- 🏠 **Address book**: default address, max 10, usable at checkout via `addressId`
- 🌸 **Beauty profile**: skin type, undertone, shade, concerns
- 🖼️ **Product image upload**: JPEG / PNG / WebP, max 2 MB
- 🛡️ **Rate limit** on login: 10 attempts per 15 minutes
- 📚 **OpenAPI / Swagger UI** at `/docs`
- ✅ **90 tests** (Vitest + Supertest), including database integration tests

---

## 🏗️ Architecture

```
Final/
├── src/, public/            # React storefront
├── render.yaml              # Render blueprint
└── Backend/
    ├── prisma/              # schema.prisma, migrations, seed.ts, data/
    ├── src/
    │   ├── routes/          # route definitions + auth / role middleware
    │   ├── controllers/     # parse request, call service, send response
    │   ├── services/        # business logic (transactions, stock, loyalty, coupons)
    │   ├── schemas/         # Zod validation schemas
    │   ├── middleware/      # auth, requireRole, validate, error handler
    │   ├── errors/          # AppError
    │   ├── lib/             # prisma client, jwt, rate limit, upload, mail
    │   └── docs/            # OpenAPI specification
    ├── tests/
    │   ├── integration/     # API tests (database)
    │   └── helpers/         # resetDb, makeToken, seedProduct
    ├── Dockerfile
    └── docker-compose.yml
```

**Request flow:** `route → middleware (auth, requireRole) → controller → service → Prisma → PostgreSQL`

---

## 🚀 Quick start

### Frontend
```bash
git clone https://github.com/sadigzadeamina07/CharlotteTilburyClone.git
cd CharlotteTilburyClone
npm install
echo "VITE_API_URL=http://localhost:4000" > .env
npm run dev
```

### Backend
```bash
cd Backend
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
# fill in DATABASE_URL and JWT_SECRET (min 16 characters)
npx prisma migrate deploy
npx tsx prisma/seed.ts      # optional: load products
npm run dev
```

The API runs on `http://localhost:4000` and Swagger UI on `http://localhost:4000/docs`.

> After changing `schema.prisma`, run `npx prisma migrate dev` **and** `npx prisma generate`.

---

## 🐳 Run with Docker

Docker Desktop must be running.

```bash
cd Backend
docker compose up --build
```

Starts PostgreSQL and the API. Migrations are applied automatically when the API container starts.
Open `http://localhost:4000/health` and `http://localhost:4000/docs`.

---

## 🧪 Tests

Tests run against a **separate database** (`.env.test`). Never point it at your development or production database: `resetDb()` deletes every row before each test.

```bash
cd Backend
# apply migrations to the test database once (PowerShell)
$line = (Get-Content .env.test | Where-Object { $_ -match '^DATABASE_URL=' }) -replace '^DATABASE_URL=',''
$env:DATABASE_URL = $line.Trim('"'); npx prisma migrate deploy; Remove-Item Env:DATABASE_URL

npm test
```

| Area | Covered |
|---|---|
| Auth | register, login, profile, change password |
| Catalog | categories, products (create / update / delete rules), image upload |
| Cart & wishlist | ownership, quantities, duplicates |
| Orders | stock rollback, price snapshot, shipping, pay / cancel, ownership |
| Coupons | admin only, duplicates, limits |
| Loyalty | earn, redeem, refund, tiers, free shipping |
| Addresses & beauty profile | defaults, limits, validation, ownership |
| Rate limit | login throttling |

---

## 🧭 API overview

Base URL: `https://charlottetilburyclone.onrender.com`. Full interactive documentation lives at **[/docs](https://charlottetilburyclone.onrender.com/docs)**.

<details open>
<summary><b>Auth & profile</b></summary>

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | - | Register |
| POST | `/auth/login` | - | Login, returns JWT |
| GET / PATCH | `/auth/me` | user | Get / update profile |
| POST | `/auth/change-password` | user | Change password |
</details>

<details open>
<summary><b>Catalog</b></summary>

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/categories` | - | List categories |
| POST | `/categories` | admin | Create category |
| PATCH / DELETE | `/categories/:id` | admin | Rename / delete (`409` if it has products) |
| GET | `/products` | - | List: `search`, `categoryId`, `minPrice`, `maxPrice`, `sort`, `order`, `page`, `limit` |
| GET | `/products/:id` | - | Get one product |
| POST | `/products` | admin | Create product |
| PATCH / DELETE | `/products/:id` | admin | Update / delete (`409 PRODUCT_IN_USE` if ordered) |
| POST | `/products/:id/image` | admin | Upload image (`multipart`, field `image`) |
</details>

<details open>
<summary><b>Shopping</b></summary>

| Method | Path | Auth | Description |
|---|---|---|---|
| GET / POST | `/cart` | user | View cart / add item |
| PATCH / DELETE | `/cart/:id` | user | Change quantity / remove |
| GET / POST | `/wishlist` | user | View / add |
| DELETE | `/wishlist/:id` | user | Remove |
| POST | `/orders` | user | Create order from cart (`shippingAddress` or `addressId`, optional `couponCode`, `useCoins`) |
| GET | `/orders` | user | My orders (`status`, `sort`, `page`, `limit`) |
| GET | `/orders/:id` | user | One order |
| POST | `/orders/:id/pay` | user | Pay a `PENDING` order |
| POST | `/orders/:id/cancel` | user | Cancel a `PENDING` order |
| POST / GET | `/coupons` | admin | Create / list coupons |
</details>

<details open>
<summary><b>Account extras</b></summary>

| Method | Path | Auth | Description |
|---|---|---|---|
| GET / POST | `/addresses` | user | List / create saved addresses |
| PATCH / DELETE | `/addresses/:id` | user | Update / delete |
| GET / PUT / DELETE | `/beauty-profile` | user | Read / create or replace / remove |
| GET | `/loyalty` | user | Coins, tier, next tier, free shipping |
| GET | `/loyalty/transactions` | user | Coin history (paginated) |
| GET | `/health` | - | Health check (database ping) |
</details>

### Try it in 60 seconds
1. `POST /auth/register`, then `POST /auth/login` and copy `data.token`
2. Open `/docs`, click **Authorize**, paste the token
3. `POST /cart` with `{ "productId": 1, "quantity": 2 }`
4. `POST /orders` with:
   ```json
   {
     "shippingAddress": {
       "fullName": "Test User",
       "line1": "Main St 1",
       "city": "Baku",
       "postalCode": "1000",
       "country": "AZ"
     }
   }
   ```
5. `POST /orders/:id/pay` and watch your coins grow at `GET /loyalty` 🪙

> Password rule: at least 10 characters and one special character.

---

## 📐 Business rules

| Rule | Behaviour |
|---|---|
| **Order transaction** | Order, items, stock decrease, coupon use and cart cleanup happen in one `$transaction`; any failure rolls everything back |
| **Stock** | Atomic `updateMany where stock >= qty`; not enough stock → `409 INSUFFICIENT_STOCK` |
| **Price snapshot** | `unitPriceCents` and the shipping address are stored on the order; later changes do not affect old orders |
| **Shipping** | Free from `5000` cents subtotal (or for `SILVER`+ members), otherwise `599` |
| **Total** | `subtotal − discounts + shipping` |
| **Coupons** | Uppercase unique code; `PERCENT` rounds down, `FIXED` never exceeds subtotal; `404` unknown, `422` inactive / expired / below minimum, `409` exhausted |
| **Loyalty** | `$1 = 1 coin` (rounded down) on payment; redeem `150` coins = `$5` off or `300` coins = `$10` off; cancelling refunds the coins |
| **Tiers** | Based on paid orders in the last 365 days: `SILVER` ≥ `$150`, `ROSE_GOLD` ≥ `$400` |
| **Addresses** | First address becomes default; max 10; deleting the default promotes another |
| **Ownership** | Someone else's cart item, order or address → `404` |
| **Order status** | `PENDING → PAID` or `CANCELLED`; conditional `updateMany` rejects double pay / cancel (`409`) |
| **Money** | Always integer cents (`32.00$ = 3200`) |

---

## ⚠️ Error format

```json
{ "error": { "code": "NOT_FOUND", "message": "Order not found" } }
```

| Status | Typical code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR`, `INVALID_COIN_AMOUNT` | Invalid input (Zod) |
| 401 | `INVALID_CREDENTIALS` | Wrong login, missing or invalid token |
| 403 | `FORBIDDEN` | Not enough permissions (admin only) |
| 404 | `NOT_FOUND`, `COUPON_NOT_FOUND` | Missing resource or someone else's |
| 409 | `EMAIL_TAKEN`, `INSUFFICIENT_STOCK`, `ORDER_NOT_PAYABLE`, `PRODUCT_IN_USE` | Conflicts |
| 422 | `CART_EMPTY`, `PRODUCT_UNAVAILABLE`, `INSUFFICIENT_COINS`, `COUPON_*` | Business rule broken |
| 429 | `RATE_LIMITED` | Too many login attempts |
| 503 | - | `/health` cannot reach the database |

---

## 🔧 Environment variables

| Name | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Token signing secret (min 16 characters) |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `PORT` | Server port (default `4000`; Render sets it automatically) |
| `CLIENT_URL` | Allowed CORS origin in production (default `http://localhost:5173`) |
| `NODE_ENV` | `development`, `test` or `production` |
| `MAIL_USER`, `MAIL_PASS` | *(optional)* Gmail credentials for sign-in emails; skipped in tests |
| `VITE_API_URL` | *(frontend)* Base URL of the API |

> 🔒 Never commit `.env` files. Only `.env.example` (without real values) belongs in the repository.

---

## 🗂️ Data model (ER diagram)

```mermaid
erDiagram
  User ||--o{ CartItem : has
  User ||--o{ WishlistItem : has
  User ||--o{ Order : places
  User ||--o{ Address : saves
  User ||--o| BeautyProfile : has
  User ||--o{ LoyaltyTransaction : earns
  Category ||--o{ Product : contains
  Product ||--o{ CartItem : "added to"
  Product ||--o{ WishlistItem : "saved in"
  Product ||--o{ OrderItem : "ordered as"
  Coupon ||--o{ Order : "applied to"
  Order ||--|{ OrderItem : includes
  Order ||--o{ LoyaltyTransaction : "logs"

  User {
    int id PK
    string email UK
    string passwordHash
    string firstName
    string lastName
    enum role "USER | ADMIN"
    int coinBalance
  }
  Category {
    int id PK
    string name UK
  }
  Product {
    int id PK
    string name
    string description
    int price "cents"
    int stock
    boolean isActive
    string imageUrl
    int categoryId FK
  }
  CartItem {
    int id PK
    int userId FK
    int productId FK
    int quantity
  }
  WishlistItem {
    int id PK
    int userId FK
    int productId FK
  }
  Coupon {
    int id PK
    string code UK
    enum type "PERCENT | FIXED"
    int value
    int minSubtotalCents
    int maxUses
    int usedCount
    datetime expiresAt
    boolean isActive
  }
  Order {
    int id PK
    int userId FK
    enum status "PENDING | PAID | CANCELLED"
    json shippingAddress
    int subtotalCents
    int discountCents
    int shippingCents
    int totalCents
    int coinsUsed
    int loyaltyDiscountCents
    int couponId FK
  }
  OrderItem {
    int id PK
    int orderId FK
    int productId FK
    int quantity
    int unitPriceCents "snapshot"
  }
  Address {
    int id PK
    int userId FK
    string fullName
    string line1
    string city
    string postalCode
    string country
    boolean isDefault
  }
  BeautyProfile {
    int id PK
    int userId FK
    enum skinType
    enum undertone
    enum shade
    string concerns
  }
  LoyaltyTransaction {
    int id PK
    int userId FK
    int orderId FK
    enum type "EARN | REDEEM | REFUND"
    int coins
  }
```

---

## ☁️ Deployment

| Part | Platform | Notes |
|---|---|---|
| Frontend | **Vercel** | Set `VITE_API_URL` to the API URL, then redeploy (Vite reads it at build time) |
| API | **Render** (Node) | Health check `/health`; set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL` |
| Database | **Render PostgreSQL** | Migrations run on start (`prisma migrate deploy`) |

Seed products on a fresh database (once):

```bash
cd Backend
# PowerShell
$env:DATABASE_URL = "<External Database URL>"
npx tsx prisma/seed.ts
Remove-Item Env:DATABASE_URL
```

---

## 🇦🇿 Azərbaycanca qısa icmal

**Charlotte Tilbury Clone** Charlotte Tilbury konseptindən ilhamlanan kosmetika e-ticarət layihəsidir: **React** vitrini və **Node.js + TypeScript + Prisma + PostgreSQL** REST API-si.

- 🔐 JWT ilə giriş, `USER` / `ADMIN` rolları
- 🛒 Səbət, istək siyahısı, tranzaksiya ilə sifariş (stok və qiymət snapshot-u)
- 🎟️ Kuponlar, 🪙 sadiqlik coinləri və səviyyələri (`SILVER`, `ROSE_GOLD`)
- 🏠 Ünvan kitabçası, 🌸 gözəllik profili, 🖼️ məhsul şəkli yükləmə
- 📖 Swagger sənədləri, 🐳 Docker Compose, ✅ 90 test, ☁️ Vercel + Render

Lokal işə salmaq: yuxarıdakı **[Quick start](#-quick-start)** bölməsinə bax.

---

<div align="center">

<img src="./public/diva.gif" width="320" alt="luxury makeup" />

*"Life is short, but your lashes shouldn't be!"* 🎀

**Built with care for elegance and performance** ✧

</div>
