<div align="center">
  <img src="https://i.pinimg.com/originals/cf/14/b4/cf14b4ec37f1e737190de6b343cb6ff4.gif" width="100%" height="200" style="border-radius: 12px; object-fit: cover; margin-bottom: 15px;" alt="coquette-banner"/>

  <h1 style="color: #c71585; margin: 10px 0;">✧ Beauty & Cosmetics E-Commerce (GlowBag) ✦</h1>

  <p><b><i style="color: #d87093;">A premium Charlotte Tilbury inspired full-stack e-commerce platform 🍓</i></b> <br> <b><i style="color: #c71585;">Peşəkar və lüks kosmetika e-ticarət platforması (Frontend + Backend) 🦢</i></b></p>

  <p>
    <img src="https://img.shields.io/badge/React_v19-FF1493?style=for-the-badge&logo=react&logoColor=white" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-FF69B4?style=for-the-badge&logo=tailwind-css&logoColor=white" />
    <img src="https://img.shields.io/badge/Vite-DB7093?style=for-the-badge&logo=vite&logoColor=white" />
    <img src="https://img.shields.io/badge/Swiper-C71585?style=for-the-badge&logo=swiper&logoColor=white" />
    <img src="https://img.shields.io/badge/Node.js_&_Express-339933?style=for-the-badge&logo=node.js&logoColor=white" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
    <img src="https://img.shields.io/badge/Prisma_7-2D3748?style=for-the-badge&logo=prisma&logoColor=white" />
    <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
    <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
  </p>
</div>

## 🔗 Links

| | |
|---|---|
| **Live API** | `https://YOUR-RENDER-URL` |
| **Swagger docs** | `https://YOUR-RENDER-URL/docs` |
| **Frontend** | `https://YOUR-FRONTEND-URL` |

<hr style="border: none; height: 2px; background: linear-gradient(to right, transparent, #ff69b4, transparent); margin: 30px 0;">

<div align="center">
  <h2 style="color: #ff1493;">🇺🇸 Frontend (English) 🇺🇸</h2>
</div>

### <span style="color: #c71585;">✦ About The Project</span>
This project is a high-end, **Charlotte Tilbury-inspired** beauty e-commerce web application featuring a responsive, aesthetic frontend and a full-featured REST API backend.

### <span style="color: #c71585;">✦ Key Features</span>
- 🪞 **<span style="color: #db7093;">Premium UI/UX:</span>** Sophisticated design tailored with seamless sliders and buttery smooth animations (Swiper).
- 💄 **<span style="color: #db7093;">Categorization:</span>** Elegantly structured, dynamic sections for makeup, skincare, and foundation.
- 💌 **<span style="color: #db7093;">Wishlist & Cart Integration:</span>** Interactive product saving, cart drawer, search & account sidebar.
- ⚡ **<span style="color: #db7093;">Modern Architecture:</span>** Built with React 19, Vite, Tailwind CSS, and Context API.

### <span style="color: #c71585;">✦ Frontend Installation</span>
```bash
git clone <repo-url>
npm install
npm run dev
```

<hr style="border: none; height: 2px; background: linear-gradient(to right, transparent, #ff69b4, transparent); margin: 30px 0;">

<div align="center">
  <h2 style="color: #ff1493;">🇦🇿 Frontend (Azərbaycan) 🇦🇿</h2>
</div>

### <span style="color: #c71585;">✦ Layihə Haqqında</span>
Bu layihə **"Charlotte Tilbury"** konseptindən ilhamlanaraq yaradılmış, premium səviyyəli kosmetika e-ticarət platformasıdır. Estetik frontend interfeysi və tam funksional REST API backend arxitekturası ilə hazırlanmışdır.

### <span style="color: #c71585;">✦ Xüsusiyyətlər</span>
- 🪞 **<span style="color: #db7093;">Premium Dizayn:</span>** Yüksək keyfiyyətli istifadəçi interfeysi və axıcı animasiyalar.
- 💄 **<span style="color: #db7093;">Kateqoriyalar:</span>** Makiyaj və dəriyə qulluq məhsulları üçün xüsusi dizayn edilmiş bölmələr.
- 💌 **<span style="color: #db7093;">İstəklər & Səbət:</span>** Məhsulların seçilmişlərə və səbətə əlavəsi, axtarış və hesab paneli.
- ⚡ **<span style="color: #db7093;">Müasir Memarlıq:</span>** React 19, Vite və Tailwind CSS üzərində qurulmuş yüksək performans.

### <span style="color: #c71585;">✦ Frontend Necə İşə Salmalı?</span>
```bash
git clone <repo-url>
npm install
npm run dev
```

<hr style="border: none; height: 2px; background: linear-gradient(to right, transparent, #ff69b4, transparent); margin: 30px 0;">

<div align="center">
  <h2 style="color: #ff1493;">⚙️ Backend — GlowBag API ⚙️</h2>
</div>

E-commerce REST API: auth, catalog, cart, wishlist, orders (`Backend/`).

**Stack:** Node.js, Express, TypeScript, Prisma 7, PostgreSQL, Zod, JWT, bcrypt, Swagger (OpenAPI), Docker, Vitest + Supertest.

### ✦ Features

- JWT auth (register, login, profile, update profile, change password), roles `USER` / `ADMIN`
- Passwords are stored only as bcrypt hashes; login returns the same error for a wrong email or a wrong password
- Categories and products (`ADMIN` creates/deactivates, everyone reads active products with filtering, sorting, pagination)
- Cart and wishlist (per user)
- **Orders**
  - created from the cart in a single database transaction (order, items, stock decrease, cart cleanup)
  - stock check: if any item is out of stock, the whole order is rolled back (`409`)
  - price snapshot: `unitPriceCents` is stored on each order item, so later price changes do not affect old orders
  - shipping: free from `5000` cents subtotal, otherwise `599`
  - users can only see and change their own orders (`404` for someone else's order)
- Order status flow: `PENDING` → `PAID` or `CANCELLED`. Cancelling restores stock. Status changes use a conditional `updateMany`, so double payment or double cancel is rejected (`409`) even under concurrent requests
- Input validation with Zod, unified error format `{ error: { code, message } }`
- OpenAPI / Swagger UI documentation (`/docs` and `/docs.json`)
- Integration tests with Vitest + Supertest (auth, categories, products, cart, wishlist, orders)

### ✦ Project structure

```
Backend/
├── prisma/            # schema.prisma + migrations
├── src/
│   ├── controllers/   # parse request, call service, send response
│   ├── services/      # business logic (transactions, stock, status flow)
│   ├── routes/        # route definitions + auth middleware
│   ├── schemas/       # Zod validation schemas
│   ├── middleware/    # auth, validation, error handler
│   ├── errors/        # AppError
│   ├── lib/           # prisma client, jwt helpers
│   └── docs/          # OpenAPI specification
├── tests/
│   ├── integration/   # API tests
│   └── helpers/       # resetDb
├── Dockerfile
└── docker-compose.yml
```

### ✦ Run locally

```bash
cd Backend
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
# fill DATABASE_URL, JWT_SECRET
npx prisma migrate deploy
npm run dev
```

Swagger UI: `http://localhost:4000/docs` (or `http://localhost:3000/docs` with Docker)

### ✦ Run with Docker

Docker Desktop must be running.

```bash
cd Backend
docker compose up --build
```

This starts PostgreSQL and the API. Migrations are applied automatically when the API container starts.

### ✦ Tests

Tests run against a **separate database** defined in `.env.test`. Do not point it to your development or production database: `resetDb()` deletes all rows before each test.

```bash
cd Backend
npm i -D dotenv-cli                                  # once
npx dotenv -e .env.test -- npx prisma migrate deploy # apply migrations to the test DB
npm test
```

### ✦ Using the API (quick start)

1. `POST /auth/register`, then `POST /auth/login` and copy `data.token`
2. Open `/docs`, click **Authorize**, paste the token
3. `POST /cart` with `{ "productId": 1, "quantity": 2 }`
4. `POST /orders` with a `shippingAddress`:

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

5. `POST /orders/:id/pay` or `POST /orders/:id/cancel`

### ✦ API overview

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/health` | - | Health check |
| GET | `/docs`, `/docs.json` | - | Swagger UI / OpenAPI JSON |
| POST | `/auth/register` | - | Register |
| POST | `/auth/login` | - | Login, returns JWT |
| GET / PATCH | `/auth/me` | user | Get / update profile |
| POST | `/auth/change-password` | user | Change password |
| GET | `/categories` | - | List categories |
| POST | `/categories` | admin | Create category |
| GET | `/products` | - | List products (search, filter, sort, pagination) |
| GET | `/products/:id` | - | Get product by ID |
| POST / DELETE | `/products` / `/products/:id` | admin | Create / deactivate product |
| GET / POST / PATCH / DELETE | `/cart` | user | Manage cart |
| GET / POST / DELETE | `/wishlist` | user | Manage wishlist |
| POST | `/orders` | user | Create order from cart |
| GET | `/orders` | user | List my orders (`page`, `limit`, `status`) |
| GET | `/orders/:id` | user | Get one order |
| POST | `/orders/:id/pay` | user | Pay a `PENDING` order |
| POST | `/orders/:id/cancel` | user | Cancel a `PENDING` order, restore stock |

### ✦ Error format

```json
{ "error": { "code": "NOT_FOUND", "message": "Order not found" } }
```

| Status | Typical code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Invalid input, empty cart |
| 401 | `INVALID_CREDENTIALS` | Wrong login, missing or invalid token |
| 403 | - | Not enough permissions (admin only) |
| 404 | `NOT_FOUND` | Resource does not exist or belongs to another user |
| 409 | `EMAIL_TAKEN`, `INVALID_STATUS` | Duplicate, not enough stock, invalid order status change |

### ✦ Environment variables

| Name | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret for signing tokens (min 16 characters) |
| `JWT_EXPIRES_IN` | Token expiration (default `7d`) |
| `PORT` | Server port (default `4000` locally, `3000` in Docker) |
| `CLIENT_URL` | Allowed CORS origin (default `http://localhost:5173`) |

### ✦ ER diagram

```mermaid
erDiagram
  User ||--o{ CartItem : has
  User ||--o{ WishlistItem : has
  User ||--o{ Order : places
  Category ||--o{ Product : contains
  Product ||--o{ CartItem : "added to"
  Product ||--o{ WishlistItem : "saved in"
  Product ||--o{ OrderItem : "ordered as"
  Order ||--|{ OrderItem : includes

  User {
    int id PK
    string email UK
    string firstName
    string lastName
    string passwordHash
    enum role "USER | ADMIN"
    int coinBalance
    datetime createdAt
  }

  Category {
    int id PK
    string name UK
    datetime createdAt
  }

  Product {
    int id PK
    string name
    string description
    int price "cents"
    int stock
    boolean isActive
    int categoryId FK
    datetime createdAt
    datetime updatedAt
  }

  CartItem {
    int id PK
    int userId FK
    int productId FK
    int quantity
    datetime createdAt
    datetime updatedAt
  }

  WishlistItem {
    int id PK
    int userId FK
    int productId FK
    datetime createdAt
  }

  Order {
    int id PK
    int userId FK
    enum status "PENDING | PAID | CANCELLED"
    json shippingAddress
    int subtotalCents
    int shippingCents
    int totalCents
    datetime createdAt
  }

  OrderItem {
    int id PK
    int orderId FK
    int productId FK
    int quantity
    int unitPriceCents "price snapshot"
  }
```

<hr style="border: none; height: 2px; background: linear-gradient(to right, transparent, #ff69b4, transparent); margin: 30px 0;">

<div align="center">
  <img src="./public/diva.gif" width="350" style="border-radius: 12px; margin-bottom: 15px;" alt="luxury-makeup"/>
  <br>
  <img src="https://i.pinimg.com/originals/d1/0c/da/d10cdac514bc1e0353ae079a5b0e0670.gif" width="350" style="border-radius: 12px; margin-bottom: 20px;" alt="makeup-aesthetic"/>

  <h3 style="color: #c71585;"><i>"Life is short, but your lashes shouldn't be!" 🎀</i></h3>
  <p><b style="color: #d87093;">Architected for absolute elegance and high performance. ✧</b></p>
</div>
