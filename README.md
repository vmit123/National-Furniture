# National Furniture and Interiors

Full-stack furniture storefront, editorial journal, and admin CMS built with React, Vite, Express, MongoDB, Razorpay, and Google OAuth (with a local JSON/in-memory fallback for development when MongoDB is not running).

## Tech Stack

- **Frontend:** React 18, Vite 5, React Router 6, Tailwind CSS 3, Framer Motion, React Hook Form + Zod, Lucide React, `@react-oauth/google`
- **Backend:** Node.js (ESM), Express 4, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `google-auth-library`, Razorpay, Zod, Helmet, CORS, Morgan, `express-rate-limit`, Cloudinary

## Key Features

- **Storefront & Catalogue:** Room categories, searchable/filterable furniture catalogue (price, material, craftsmanship, in-stock, 3-col / 5-col / list views), curated lookbook collections, and editorial journal.
- **Customer Authentication & Google Sign-In:** Email/password registration and login plus Google Identity Services (`@react-oauth/google` + `google-auth-library` server-side ID token verification), gating add-to-cart until signed in.
- **Cart, Wishlist & Checkout:** Persistent cart and wishlist, Razorpay checkout with PDF receipt download, and order tracking.
- **Performance & UX:** Dedicated shimmer skeleton loaders across storefront and admin pages, plus responsive AVIF/WebP image delivery (`<picture>`, `srcSet`, `sizes`, lazy/eager loading).
- **Admin Studio (`/admin`):** Protected portal for managing products, categories, enquiries, orders/revenue, coupons, notifications, and newsletter subscribers.

## Project Structure

```text
.
├── package.json              # Root scripts for running frontend, backend, and seeding
├── frontend/                 # Vite + React storefront & admin UI
│   ├── public/               # Static assets, optimized/ (AVIF/WebP), sitemap.xml
│   ├── package.json
│   └── src/
│       ├── App.jsx           # Public & /admin routes
│       ├── components/       # UI, UserAuthModal, EditorialImage, skeletons/*
│       ├── context/          # AuthContext, UserAuthContext, CartContext
│       ├── data/             # Static/fallback data
│       ├── pages/            # Storefront pages + pages/admin/*
│       └── services/         # API client services
└── backend/                  # Express API server
    ├── package.json
    └── src/
        ├── app.js            # Express app, middleware, /api/* routes
        ├── server.js         # Entry point
        ├── config/           # DB connection (MongoDB / local-json-dev) & Cloudinary
        ├── controllers/      # auth, userAuth, products, orders, razorpay, notifications, etc.
        ├── middleware/       # Rate limiter, error handlers, requireAdmin
        ├── models/           # Admin, User, Product, Category, Collection, Article, Order, Enquiry, etc.
        ├── routes/
        └── utils/            # seed.js
```

## Getting Started

### 1. Install Dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Variables

**`backend/.env`:**
- `PORT` (default: `5001`)
- `NODE_ENV` (`development`)
- `CLIENT_ORIGIN` (default: `http://localhost:5173`)
- `MONGODB_URI` (local `mongodb://127.0.0.1:27017/nfi_store` or MongoDB Atlas URI)
- `JWT_SECRET` (long random secret, min 32 chars)
- `JWT_EXPIRES_IN` (default: `1d`)
- `GOOGLE_CLIENT_ID` (Google OAuth 2.0 Web Client ID)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (optional)
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`

**`frontend/.env`:**
- `VITE_API_BASE_URL` (e.g. `http://localhost:5001/api`)
- `VITE_GOOGLE_CLIENT_ID` (same Google OAuth 2.0 Web Client ID)

### 3. Seed the Database (Optional)

```bash
npm run seed
```

### 4. Run in Development

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5001/api`
- Health check: `GET /api/health`

## Available Scripts (Root)

- `npm run dev:backend` — Start Express server with `nodemon`
- `npm run dev:frontend` — Start Vite dev server
- `npm run build:frontend` — Build frontend for production
- `npm run start:backend` — Start Express server with `node`
- `npm run seed` — Run `backend/src/utils/seed.js`

## Routes Overview

### Frontend
- **Storefront:** `/`, `/furniture`, `/furniture/:slug`, `/collections`, `/design-services`, `/journal`, `/journal/:slug`, `/our-story`, `/contact`, `/wishlist`, `/cart`, `/checkout`, `/track-order`, `/privacy`
- **Admin:** `/admin/login`, `/admin`, `/admin/orders`, `/admin/products`, `/admin/categories`, `/admin/enquiries`, `/admin/newsletter`, `/admin/notifications`, `/admin/coupons`, `/admin/settings`

### Backend API (`/api`)
- `GET /api/health` — Service and database status (`mongodb` or `local-json-dev`)
- `/api/auth` — Admin authentication
- `/api/users` — Customer registration, login, Google OAuth (`POST /api/users/google`), and session (`/api/users/me`)
- `/api/products`, `/api/categories`, `/api/collections`, `/api/articles` — Storefront catalog & editorial
- `/api/orders`, `/api/create-order` — Orders & Razorpay checkout
- `/api/enquiries`, `/api/newsletter`, `/api/v1/notifications` — Enquiries, newsletter & notifications
- `/api/admin` — Admin management endpoints
