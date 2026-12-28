# ShopSphere

A professional full-stack e-commerce platform built with **Laravel 13** (REST API) and **React 19 + Vite** (SPA).

Customers can browse and search products, manage a cart and wishlist, check out, pay with Stripe (test mode), and track orders. Administrators get a dashboard for products, categories, customers, orders, inventory, coupons, reviews, and analytics.

> **Status:** Phase 2 (database design & authentication) complete — ERD documented, Sanctum bearer-token auth API with roles/authorization, and frontend auth pages with protected routes. Next: Phase 3 (product & category management).

---

## Architecture

```
ShopSphere/
├── backend/     Laravel 13 REST API (PHP 8.4, MySQL 8, Sanctum)
├── frontend/    React 19 + Vite + Tailwind SPA (Axios, React Router, Zustand)
└── docs/        Project documentation (DATABASE.md — ERD & schema design)
```

- **Backend** owns authentication, business logic, validation, payments, and persistence.
- **Frontend** is a separate SPA that communicates with the backend over JSON APIs using Axios.
- Cross-origin requests are restricted to the configured `FRONTEND_URL`.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 13, PHP 8.4, MySQL 8 (`utf8mb4`), Eloquent, Form Requests, API Resources, Services, Policies/Gates |
| Authentication | Laravel Sanctum bearer tokens (personal access tokens) |
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router, Zustand, Axios, Lucide React, React Hook Form |
| Payments | Stripe (test mode, Phase 7) |
| Tooling | Git, Composer, npm, ESLint, Pint, PHPUnit |

---

## Prerequisites

- PHP **8.4+** with `pdo_mysql`, `pdo_sqlite`, `mbstring`, `openssl`, `curl`, `gd`, `intl`, `fileinfo`
- Composer **2.x**
- Node.js **20.19+** (or 22 LTS) and npm
- MySQL **8.0+** (e.g., via Laragon on Windows)
- `pdo_sqlite` is used for isolated in-memory PHPUnit tests (never touches the dev database)

---

## Getting Started

### 1. Clone the repository

```powershell
git clone https://github.com/Abdulqadir1234/ShopSphere.git
cd ShopSphere
```

### 2. Create the database

Create an empty MySQL database:

```sql
CREATE DATABASE shopsphere CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Backend setup

```powershell
cd backend
composer install
Copy-Item .env.example .env
php artisan key:generate
```

Edit `backend/.env` locally and set `DB_PASSWORD` to your MySQL root/user password (never commit `.env`).

Run the migrations:

```powershell
php artisan migrate
```

Optionally create the first administrator account by setting `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`, then run:

```powershell
php artisan db:seed
```

Start the API server:

```powershell
php artisan serve
```

The API runs at **http://localhost:8000**.

### 4. Frontend setup

In a second terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The storefront runs at **http://localhost:5173**.

Open http://localhost:5173 — the home page should show **"ShopSphere API is reachable"** when the backend is running. From there you can register, sign in, manage your account, and (for admins) open the admin area.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Purpose | Local default |
|---|---|---|
| `APP_NAME` | Application name | `ShopSphere` |
| `APP_ENV` | Environment | `local` |
| `APP_DEBUG` | Debug mode — must be `false` in production | `true` |
| `APP_URL` | Backend base URL | `http://localhost:8000` |
| `FRONTEND_URL` | Allowed CORS origin | `http://localhost:5173` |
| `DB_CONNECTION` | Database driver | `mysql` |
| `DB_HOST` | Database host | `127.0.0.1` |
| `DB_PORT` | Database port | `3306` |
| `DB_DATABASE` | Database name | `shopsphere` |
| `DB_USERNAME` | Database user | `root` |
| `DB_PASSWORD` | Database password | *(set locally, never commit)* |
| `ADMIN_NAME` | Display name for seeded admin | `ShopSphere Admin` |
| `ADMIN_EMAIL` | Email for seeded admin — seeder skips if blank | *(blank)* |
| `ADMIN_PASSWORD` | Password for seeded admin — seeder skips if blank | *(blank)* |

Stripe variables (`STRIPE_KEY`, `STRIPE_SECRET`, `STRIPE_WEBHOOK_SECRET`) will be added in Phase 7.

### Frontend (`frontend/.env`)

| Variable | Purpose | Local default |
|---|---|---|
| `VITE_API_URL` | Base URL of the Laravel API | `http://localhost:8000/api` |

`VITE_*` values are bundled into the browser build — never put secrets in frontend env files.

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/up` | Public | Laravel health check |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a customer account → user + bearer token |
| `POST` | `/api/auth/login` | Public | Login → user + bearer token (5 failed attempts/min per email+IP) |
| `GET` | `/api/auth/me` | Bearer | Current authenticated user |
| `POST` | `/api/auth/logout` | Bearer | Revoke the current token |
| `PATCH` | `/api/account/profile` | Bearer | Update name / email |
| `PUT` | `/api/account/password` | Bearer | Change password (revokes other tokens) |
| `GET` | `/api/admin/me` | Bearer + admin | Verify admin access (foundation for admin endpoints) |

Protected endpoints require the header `Authorization: Bearer <token>`. Validation failures return `422` with `{ message, errors }`; unauthenticated requests return `401`; non-admin access to admin routes returns `403`.

Example `GET /api/health` response:

```json
{
  "status": "ok",
  "service": "ShopSphere",
  "timestamp": "2026-12-28T14:19:12+00:00"
}
```

Error responses from the API are normalized in `frontend/src/lib/api.js` (`error.normalized = { status, message, errors }`). The Axios client attaches the stored bearer token to requests and clears the session when the API answers `401` for a protected endpoint.

### Frontend Routes

| Route | Access | Page |
|---|---|---|
| `/` | Public | Home with API status |
| `/login` | Guests only (authenticated users are redirected home) | Sign in |
| `/register` | Guests only | Create a customer account |
| `/account` | Authenticated | Profile details + change password |
| `/admin` | Admin role only (customers see a 403 page) | Admin area placeholder (dashboard arrives in Phase 8) |
| `*` | Public | 404 page |

---

## Useful Commands

### Backend (`backend/`)

```powershell
php artisan route:list          # list routes
php artisan migrate:status      # check migration state
vendor\bin\pint --test          # code style check
php artisan test                # run tests (requires pdo_sqlite or test DB config)
```

### Frontend (`frontend/`)

```powershell
npm run dev       # start Vite dev server
npm run lint      # ESLint
npm run build     # production build
npm run preview   # preview production build
```

---

## Roadmap

- [x] **Phase 1** — Project setup, MySQL connection, API routing, health endpoint, CORS, Axios client, docs
- [x] **Phase 2** — Database design & authentication (ERD, Sanctum bearer auth, roles & authorization, frontend auth pages, protected routes, tests)
- [ ] **Phase 3** — Product & category management
- [ ] **Phase 4** — Customer storefront
- [ ] **Phase 5** — Cart & wishlist
- [ ] **Phase 6** — Checkout & orders
- [ ] **Phase 7** — Stripe payment integration (test mode)
- [ ] **Phase 8** — Admin dashboard
- [ ] **Phase 9** — Testing & security
- [ ] **Phase 10** — Deployment & portfolio preparation

---

## Security Notes

- Never commit `.env` files or real credentials. Only `.env.example` templates belong in Git.
- Keep `APP_DEBUG=false` in production.
- All admin operations must be enforced by backend authorization (policies/middleware), not just hidden UI.
- Stripe must stay in test mode until launch, and webhooks must be verified server-side.
