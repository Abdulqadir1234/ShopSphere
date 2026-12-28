# ShopSphere

A professional full-stack e-commerce platform built with **Laravel 13** (REST API) and **React 19 + Vite** (SPA).

Customers can browse and search products, manage a cart and wishlist, check out, pay with Stripe (test mode), and track orders. Administrators get a dashboard for products, categories, customers, orders, inventory, coupons, reviews, and analytics.

> **Status:** Phase 1 (project setup) — backend API foundation, database connection, and frontend API client are configured. Feature phases are in progress.

---

## Architecture

```
ShopSphere/
├── backend/     Laravel 13 REST API (PHP 8.4, MySQL 8, Sanctum — Phase 2)
└── frontend/    React 19 + Vite SPA (Axios)
```

- **Backend** owns authentication, business logic, validation, payments, and persistence.
- **Frontend** is a separate SPA that communicates with the backend over JSON APIs using Axios.
- Cross-origin requests are restricted to the configured `FRONTEND_URL`.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Laravel 13, PHP 8.4, MySQL 8 (`utf8mb4`), Eloquent, Form Requests, API Resources (planned) |
| Authentication | Laravel Sanctum bearer tokens (planned, Phase 2) |
| Frontend | React 19, Vite 8, React Router, Zustand, Axios, Tailwind CSS, Lucide React, React Hook Form (installed progressively per phase) |
| Payments | Stripe (test mode, Phase 7) |
| Tooling | Git, Composer, npm, ESLint, Pint, PHPUnit |

---

## Prerequisites

- PHP **8.4+** with `pdo_mysql`, `mbstring`, `openssl`, `curl`, `gd`, `intl`, `fileinfo`
- Composer **2.x**
- Node.js **20.19+** (or 22 LTS) and npm
- MySQL **8.0+** (e.g., via Laragon on Windows)
- Optionally `pdo_sqlite` enabled for isolated PHPUnit in-memory tests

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

Open http://localhost:5173 — the status page should show **"ShopSphere API is reachable"** when the backend is running.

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

Example `GET /api/health` response:

```json
{
  "status": "ok",
  "service": "ShopSphere",
  "timestamp": "2026-12-28T14:19:12+00:00"
}
```

Error responses from the API are normalized in `frontend/src/lib/api.js` (`error.normalized = { status, message, errors }`).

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
- [ ] **Phase 2** — Database design & authentication (Sanctum, roles, authorization)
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
