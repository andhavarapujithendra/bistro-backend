# 🍽️ Bistro Backend

> Production-grade REST API for the Intelligent Bistro restaurant ordering platform.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.x-blue)](https://expressjs.com)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-purple)](https://prisma.io)
[![License](https://img.shields.io/badge/license-MIT-orange)](LICENSE)

---

## 🚀 Features

- **JWT Authentication** — Access + Refresh token system with auto-rotation
- **AI-Powered Chat** — Claude (Anthropic) integration for natural language order management
- **RESTful API** — Full CRUD for menu, cart, and orders
- **Rate Limiting** — Protect auth endpoints from brute-force attacks
- **Prisma ORM** — Type-safe SQLite (upgradeable to PostgreSQL in one line)
- **Centralized Error Handling** — Structured JSON errors with request IDs

---

## 📁 Project Structure

```
bistro-backend/
├── src/
│   ├── server.js              # Express app + port binding
│   ├── config/
│   │   ├── environment.js     # Env var validation
│   │   └── database.js        # Prisma singleton
│   ├── middleware/
│   │   ├── auth.js            # JWT verification
│   │   ├── errorHandler.js    # Centralized error formatting
│   │   ├── rateLimit.js       # Express-rate-limit config
│   │   └── requestLogger.js   # Structured logging
│   ├── routes/
│   │   ├── auth.routes.js     # POST /api/auth/*
│   │   ├── menu.routes.js     # GET  /api/menu/*
│   │   ├── cart.routes.js     # GET/POST/DELETE /api/cart/*
│   │   ├── order.routes.js    # GET/POST /api/orders/*
│   │   └── ai.routes.js       # POST /api/ai/chat
│   ├── controllers/           # Request handlers (thin layer)
│   ├── services/              # Business logic
│   └── utils/
│       ├── jwt.js             # Token sign + verify
│       ├── validators.js      # Input validation schemas
│       └── errors.js          # Custom error classes
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.js                # Sample menu data
├── tests/
│   └── integration/           # Jest + Supertest
├── .env.example               # Environment template
├── Dockerfile                 # Railway.app deployment
├── IMPLEMENTATION_GUIDE.md    # Full technical guide
└── package.json
```

---

## ⚡ Quick Start

### Prerequisites

- Node.js v18+
- npm v9+

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/bistro-backend.git
cd bistro-backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
DATABASE_URL="file:./dev.db"
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-key-min-32-chars
ANTHROPIC_API_KEY=your-anthropic-api-key
```

### 3. Initialize Database

```bash
npx prisma migrate dev --name init
npm run prisma:seed
```

### 4. Start Development Server

```bash
npm run dev
# Server running at http://localhost:3000
```

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Create new user account |
| `POST` | `/api/auth/login` | Login and receive tokens |
| `POST` | `/api/auth/refresh` | Rotate access token using refresh token |

### Menu

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/menu` | All menu items with categories |
| `GET` | `/api/menu/categories` | All categories |
| `GET` | `/api/menu/:id` | Single menu item |

### Cart _(requires auth)_

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/cart` | Get user's current cart |
| `POST` | `/api/cart/add` | Add item to cart |
| `PUT` | `/api/cart/update` | Update item quantity |
| `DELETE` | `/api/cart/remove/:itemId` | Remove item from cart |
| `DELETE` | `/api/cart/clear` | Clear entire cart |

### Orders _(requires auth)_

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/orders` | Place order from current cart |
| `GET` | `/api/orders` | Order history |
| `GET` | `/api/orders/:id` | Single order detail |

### AI Chat _(requires auth)_

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai/chat` | Natural language cart modification |

**Example request:**
```json
{
  "message": "Add 2 burgers and remove the pasta"
}
```

**Example response:**
```json
{
  "actions": [
    { "action": "add", "menuItemId": "burger_123", "quantity": 2 },
    { "action": "remove", "menuItemId": "pasta_456" }
  ],
  "cart": { "items": [...], "total": 18.50 }
}
```

---

## 🗄️ Database Schema

```
Users ──< Orders ──< OrderItems >── MenuItems
Users ──── Cart  ──< CartItems  >── MenuItems
MenuItems >── Categories
```

See [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) for the complete Prisma schema.

---

## 🧪 Testing

```bash
# Run all tests
npm test

# With coverage report
npm run test:coverage

# Specific test file
npx jest tests/integration/auth.test.js
```

---

## 🐳 Deployment (Railway.app)

1. Push to GitHub
2. Connect repo to [Railway.app](https://railway.app)
3. Set environment variables in Railway dashboard
4. Deploy — Railway auto-detects Node.js and runs `npm start`

For SQLite persistence, attach a Railway volume at `/app/prisma/`.

---

## 📖 Full Documentation

See [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md) for:
- Complete architecture diagrams
- Step-by-step setup instructions
- Security best practices
- Week-by-week development checklist
- Deployment guide
- Troubleshooting & FAQs

---

## 📄 License

MIT — see [LICENSE](LICENSE)
