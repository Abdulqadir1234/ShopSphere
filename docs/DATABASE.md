# ShopSphere — Database Design (ERD)

Database engine: **MySQL 8.0**, charset `utf8mb4`, collation `utf8mb4_unicode_ci`.
Monetary values use `DECIMAL`, never floats. Timestamps are stored in UTC.

> Migrations are introduced phase by phase (see [Implementation Schedule](#implementation-schedule)). This document is the single source of truth for the target schema.

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ PERSONAL_ACCESS_TOKENS : "owns"
    USERS ||--o| CARTS : "has"
    USERS ||--o| WISHLISTS : "has"
    USERS ||--o{ ADDRESSES : "saves"
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ REVIEWS : "writes"
    USERS ||--o{ COUPON_USAGES : "redeems"
    USERS ||--o{ INVENTORY_MOVEMENTS : "adjusts"

    CATEGORIES ||--o{ CATEGORIES : "parent of"
    CATEGORIES ||--o{ PRODUCTS : "contains"

    PRODUCTS ||--o{ PRODUCT_IMAGES : "has"
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "has"
    PRODUCTS ||--o{ REVIEWS : "receives"
    PRODUCTS ||--o{ WISHLIST_ITEMS : "saved in"
    PRODUCTS ||--o{ CART_ITEMS : "added to"

    PRODUCT_VARIANTS ||--o{ CART_ITEMS : "chosen as"
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "sold as"
    PRODUCT_VARIANTS ||--o{ INVENTORY_MOVEMENTS : "stock changes"

    CARTS ||--o{ CART_ITEMS : "contains"
    WISHLISTS ||--o{ WISHLIST_ITEMS : "contains"

    ORDERS ||--o{ ORDER_ITEMS : "contains"
    ORDERS ||--o{ ORDER_STATUS_HISTORIES : "tracks"
    ORDERS ||--o{ PAYMENTS : "paid by"
    ORDERS ||--o| COUPON_USAGES : "uses"

    COUPONS ||--o{ COUPON_USAGES : "redeemed as"
```

---

## Tables

### 1. `users` *(Phase 2)*

| Column | Type | Notes |
|---|---|---|
| `id` | `BIGINT UNSIGNED` PK | |
| `name` | `VARCHAR(255)` | |
| `email` | `VARCHAR(255)` UNIQUE | |
| `email_verified_at` | `TIMESTAMP` NULL | |
| `password` | `VARCHAR(255)` | Hashed (bcrypt) |
| `role` | `VARCHAR(20)` DEFAULT `'customer'`, INDEX | Cast to `App\Enums\UserRole` (`customer`, `admin`) |
| `remember_token` | `VARCHAR(100)` NULL | |
| `created_at`, `updated_at` | `TIMESTAMP` | |

**Relationships:** 1–1 `cart`, 1–1 `wishlist`, 1–N `addresses`, `orders`, `reviews`, `coupon_usages`; 1–N `personal_access_tokens` (Sanctum).

---

### 2. `personal_access_tokens` *(Phase 2 — Sanctum)*

Standard Sanctum polymorphic token table: `id`, `tokenable_type`, `tokenable_id`, `name`, `token` (UNIQUE, 64), `abilities` (TEXT), `last_used_at`, `expires_at`, timestamps. Index on `(tokenable_type, tokenable_id)`.

Auth strategy: **Bearer tokens** via Sanctum (not cookie-based SPA auth), so `supports_credentials = false` in CORS and no CSRF cookie flow is needed.

---

### 3. `categories` *(Phase 3)*

| Column | Type | Notes |
|---|---|---|
| `id` | PK | |
| `parent_id` | `BIGINT UNSIGNED` NULL FK → `categories.id` | `nullOnDelete` — optional subcategories |
| `name` | `VARCHAR(255)` | |
| `slug` | `VARCHAR(255)` UNIQUE | |
| `description` | `TEXT` NULL | |
| `image` | `VARCHAR(255)` NULL | Storage path |
| `is_active` | `BOOLEAN` DEFAULT true | |
| `sort_order` | `INT UNSIGNED` DEFAULT 0 | |
| timestamps | | Index `(parent_id, is_active)` |

**Relationships:** 1–N `products`; self-referencing parent/children.

---

### 4. `products` *(Phase 3)*

| Column | Type | Notes |
|---|---|---|
| `id` | PK | |
| `category_id` | FK → `categories.id` | `restrictOnDelete` — cannot delete a category with products |
| `name` | `VARCHAR(255)` | |
| `slug` | `VARCHAR(255)` UNIQUE | |
| `sku` | `VARCHAR(100)` UNIQUE | Base product SKU |
| `short_description` | `VARCHAR(500)` NULL | |
| `description` | `TEXT` NULL | |
| `price` | `DECIMAL(10,2)` | Regular price |
| `sale_price` | `DECIMAL(10,2)` NULL | Discounted price when set (`sale_price < price`) |
| `is_featured` | `BOOLEAN` DEFAULT false | |
| `is_active` | `BOOLEAN` DEFAULT true | |
| timestamps | | Indexes: `(category_id, is_active)`, `(is_featured, is_active)`, `(name)` |

**Relationships:** N–1 `category`; 1–N `images`, `variants`, `reviews`, `cart_items`, `wishlist_items`.
**Rating:** average & count are computed from approved reviews (`withAvg` / `withCount`), not stored, to avoid stale data.

---

### 5. `product_images` *(Phase 3)*

`id`, `product_id` FK → `products.id` (`cascadeOnDelete`), `path`, `alt_text` NULL, `sort_order` DEFAULT 0, `is_primary` DEFAULT false, timestamps. Index `(product_id, sort_order)`.

---

### 6. `product_variants` *(Phase 3)*

**Single source of truth for stock and SKUs.** Every product has at least one variant; simple products (no size/color) get one default variant.

| Column | Type | Notes |
|---|---|---|
| `id` | PK | |
| `product_id` | FK → `products.id` | `cascadeOnDelete` |
| `sku` | `VARCHAR(100)` UNIQUE | Variant SKU |
| `name` | `VARCHAR(255)` NULL | Display name (e.g. "Black / Large"). NULL for default variant |
| `attributes` | `JSON` NULL | e.g. `{"color":"Black","size":"L"}` |
| `price` | `DECIMAL(10,2)` NULL | Optional override; NULL → use product price/sale_price |
| `stock_quantity` | `INT UNSIGNED` DEFAULT 0 | Never decremented below zero (checked inside DB transactions) |
| `is_active` | `BOOLEAN` DEFAULT true | |
| timestamps | | Index `(product_id, is_active)` |

**Overselling prevention:** checkout decrements `stock_quantity` inside a transaction with `lockForUpdate()` and aborts if insufficient; each change is logged in `inventory_movements`.

---

### 7. `carts` / `cart_items` *(Phase 5)*

**`carts`:** `id`, `user_id` FK → `users.id` UNIQUE (`cascadeOnDelete`), timestamps. One persisted cart per authenticated customer. Guest carts live in frontend state (Zustand persisted) and merge into the DB cart after login.

**`cart_items`:** `id`, `cart_id` FK (`cascadeOnDelete`), `product_id` FK (`cascadeOnDelete`), `product_variant_id` FK → `product_variants.id` (`cascadeOnDelete`), `quantity` `INT UNSIGNED`, timestamps.
Unique `(cart_id, product_variant_id)`; index `(product_id)`.
Prices are **not** stored on cart items — always recalculated server-side from current product/variant prices.

---

### 8. `wishlists` / `wishlist_items` *(Phase 5)*

**`wishlists`:** `id`, `user_id` FK UNIQUE (`cascadeOnDelete`), timestamps.
**`wishlist_items`:** `id`, `wishlist_id` FK (`cascadeOnDelete`), `product_id` FK (`cascadeOnDelete`), timestamps. Unique `(wishlist_id, product_id)`.

---

### 9. `addresses` *(Phase 6)*

`id`, `user_id` FK (`cascadeOnDelete`), `label` NULL (Home/Work), `full_name`, `phone`, `address_line1`, `address_line2` NULL, `city`, `state` NULL, `postal_code`, `country`, `is_default_shipping` DEFAULT false, `is_default_billing` DEFAULT false, timestamps. Index `(user_id)`.

---

### 10. `orders` *(Phase 6)*

| Column | Type | Notes |
|---|---|---|
| `id` | PK | |
| `user_id` | FK → `users.id` | `restrictOnDelete` — orders are financial records |
| `order_number` | `VARCHAR(32)` UNIQUE | Human-readable e.g. `ORD-20261228-XXXX` |
| `status` | `VARCHAR(20)` DEFAULT `pending`, INDEX | `pending`, `processing`, `shipped`, `delivered`, `cancelled`, `refunded` — cast to `App\Enums\OrderStatus` |
| `payment_status` | `VARCHAR(20)` DEFAULT `pending` | `pending`, `paid`, `failed`, `refunded`, `partially_refunded` |
| `currency` | `CHAR(3)` DEFAULT `'USD'` | |
| `subtotal` | `DECIMAL(12,2)` | Sum of item totals |
| `discount_total` | `DECIMAL(12,2)` DEFAULT 0 | Coupon discount |
| `shipping_total` | `DECIMAL(12,2)` DEFAULT 0 | |
| `grand_total` | `DECIMAL(12,2)` | `subtotal - discount_total + shipping_total` |
| `coupon_id` | FK → `coupons.id` NULL | `nullOnDelete` |
| `coupon_code` | `VARCHAR(50)` NULL | Snapshot |
| `shipping_method` | `VARCHAR(50)` NULL | |
| `shipping_address` | `JSON` | Snapshot of shipping address |
| `billing_address` | `JSON` NULL | Snapshot; NULL = same as shipping |
| `customer_email` | `VARCHAR(255)` | Snapshot |
| `customer_note` | `TEXT` NULL | |
| `placed_at` | `TIMESTAMP` NULL | |
| `shipped_at`, `delivered_at`, `cancelled_at` | `TIMESTAMP` NULL | |
| timestamps | | Indexes: `(user_id, status)`, `(status, created_at)`, `(payment_status)` |

**State transitions** are validated server-side (e.g. `pending → processing → shipped → delivered`; `pending`/`processing` → `cancelled`; `paid` orders → `refunded`).

---

### 11. `order_items` *(Phase 6)*

`id`, `order_id` FK (`cascadeOnDelete`), `product_id` FK NULL (`nullOnDelete`), `product_variant_id` FK NULL (`nullOnDelete`), `product_name`, `variant_name` NULL, `sku`, `unit_price` `DECIMAL(10,2)`, `quantity` `INT UNSIGNED`, `total` `DECIMAL(12,2)`, timestamps. Index `(order_id)`.

**Snapshots** (name, variant, SKU, unit price) preserve historical accuracy even if the product changes or is deleted later.

---

### 12. `order_status_histories` *(Phase 6)*

`id`, `order_id` FK (`cascadeOnDelete`), `status`, `comment` NULL, `changed_by` FK → `users.id` NULL (`nullOnDelete`), timestamps. Index `(order_id, created_at)`. Powers order tracking / audit trail.

---

### 13. `coupons` / `coupon_usages` *(Phase 6)*

**`coupons`:** `id`, `code` `VARCHAR(50)` UNIQUE, `description` NULL, `type` (`percentage` | `fixed`), `value` `DECIMAL(10,2)`, `min_order_amount` `DECIMAL(10,2)` NULL, `max_discount_amount` `DECIMAL(12,2)` NULL (percentage cap), `usage_limit` `INT UNSIGNED` NULL (global), `usage_limit_per_user` `INT UNSIGNED` DEFAULT 1, `starts_at` NULL, `expires_at` NULL, `is_active` DEFAULT true, timestamps. Index `(code, is_active, expires_at)`.

**`coupon_usages`:** `id`, `coupon_id` FK (`cascadeOnDelete`), `user_id` FK (`restrictOnDelete`), `order_id` FK UNIQUE (`cascadeOnDelete`), `discount_amount` `DECIMAL(12,2)`, timestamps. Index `(coupon_id, user_id)`. Limits are counted inside the checkout transaction.

---

### 14. `payments` *(Phase 7)*

`id`, `order_id` FK (`cascadeOnDelete`), `provider` DEFAULT `'stripe'`, `provider_payment_id` `VARCHAR(255)` NULL UNIQUE (Stripe PaymentIntent / Checkout Session ID), `provider_checkout_session_id` NULL UNIQUE, `amount` `DECIMAL(12,2)`, `currency` `CHAR(3)`, `status` (`pending`, `succeeded`, `failed`, `refunded`, `cancelled`) DEFAULT `pending`, `payment_method` NULL, `failure_message` NULL, `paid_at` NULL, `refunded_at` NULL, timestamps. Indexes `(order_id, status)`.

Multiple rows per order are allowed (retry attempts). Order status changes **only** after verified Stripe webhooks server-side — never from browser responses. No card data is ever stored.

---

### 15. `reviews` *(Phase 4, moderated in Phase 8)*

`id`, `product_id` FK (`cascadeOnDelete`), `user_id` FK (`cascadeOnDelete`), `rating` `TINYINT UNSIGNED` (1–5, validated in app), `title` `VARCHAR(255)` NULL, `comment` `TEXT` NULL, `status` (`pending`, `approved`, `rejected`) DEFAULT `pending`, timestamps. Unique `(product_id, user_id)` — one review per customer per product. Index `(product_id, status)`. Product average rating uses only `approved` reviews.

---

### 16. `inventory_movements` *(Phase 3)*

`id`, `product_variant_id` FK (`cascadeOnDelete`), `order_id` FK NULL (`nullOnDelete`), `user_id` FK NULL (`nullOnDelete` — admin who adjusted), `type` (`initial`, `purchase`, `sale`, `return`, `adjustment`), `quantity_change` `INT` (signed), `quantity_after` `INT UNSIGNED`, `reason` `VARCHAR(255)` NULL, timestamps. Index `(product_variant_id, created_at)`.

Full audit trail for every stock change; used for inventory reports and restoring stock on cancellations/refunds.

---

## Laravel Framework Tables *(present)*

`password_reset_tokens`, `sessions`, `cache`, `jobs`, `job_batches`, `failed_jobs` — framework infrastructure, not part of the domain model.

---

## Key Design Decisions

1. **Roles:** a single indexed `role` column + PHP backed enum (`UserRole`) instead of a roles/permissions package. Two fixed roles (`customer`, `admin`) are required; if granular permissions are ever needed, this can be migrated to `roles`/`permissions` tables without touching feature code that checks `isAdmin()`.
2. **Stock on variants only:** eliminates dual sources of truth between product-level and variant-level stock. Every product has at least one variant (a default one when no options exist).
3. **Immutable order snapshots:** product name, variant, SKU, unit price, coupon code, and addresses are copied into orders/order items so history never changes when catalog or profile data is edited.
4. **Server-side pricing:** cart/order totals are always recalculated by the server; client prices are never trusted.
5. **Soft deletion of catalog items:** products/categories use status flags (`is_active`) for storefront visibility; deletes are restricted or nullify order references instead of destroying order history.
6. **Transactions for money & stock:** checkout, coupon redemption, stock decrement/restore, and payment status updates run inside `DB::transaction` with row locks.
7. **Bearer-token auth (Sanctum):** stateless tokens for the separate SPA; no CSRF cookie flow; CORS limited to `FRONTEND_URL`.

---

## Implementation Schedule

| Phase | Tables / changes |
|---|---|
| **2** | `users.role`, `personal_access_tokens` |
| **3** | `categories`, `products`, `product_images`, `product_variants`, `inventory_movements` |
| **4** | `reviews` |
| **5** | `carts`, `cart_items`, `wishlists`, `wishlist_items` |
| **6** | `addresses`, `coupons`, `coupon_usages`, `orders`, `order_items`, `order_status_histories` |
| **7** | `payments` |
| **8** | Review moderation & inventory management build on existing tables |

Each phase adds migrations only for the tables it needs; no future-phase table is created early.

---

## Testing Database

Automated tests must **never** touch the development `shopsphere` database. Tests run against an isolated database (in-memory SQLite if `pdo_sqlite` is enabled, or a separate `shopsphere_testing` MySQL database configured in `phpunit.xml` / `.env.testing`).
