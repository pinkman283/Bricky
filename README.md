# Bricky: Production-Grade Construction Accounting & Financial Management System

Bricky is an enterprise-grade financial lifecycle and double-entry accounting software purpose-built for residential construction projects. Engineered with **Next.js 16 (App Router)**, **React 19**, **TypeScript (Strict Mode)**, **Tailwind CSS**, and **Drizzle ORM**, Bricky provides unified database persistence across **Local PostgreSQL** (development/testing) and **Supabase-hosted PostgreSQL** (managed production).

Default Locale: **Bangladeshi Taka (`BDT` / `৳`)** | Timezone: **`Asia/Dhaka`** | Language: **English**

---

## 🏗️ Architecture Overview

```text
┌────────────────────────────────────────────────────────────────────────┐
│                        Next.js 16 App Router                           │
│  Server Components · Server Actions · Route Handlers · shadcn/ui Design │
└────────────────────────────────────┬───────────────────────────────────┘
                                     │
           ┌─────────────────────────┴────────────────────────┐
           ▼                                                  ▼
┌───────────────────────┐                          ┌─────────────────────┐
│  Accounting Engine    │                          │   Auth & Storage    │
│  - Double-entry GL    │                          │  - IAuthProvider    │
│  - Exact Decimal Math │                          │  - IStorageAdapter  │
│  - Trial Balance      │                          └─────────────────────┘
└──────────┬────────────┘
           │
┌──────────▼─────────────────────────────────────────────────────────────┐
│                        Drizzle ORM Repositories                        │
│   Projects · Expenses · Purchases · Payments · Inventory · Admin · Audit │
└────────────────────────────────────┬───────────────────────────────────┘
                                     │
┌────────────────────────────────────▼───────────────────────────────────┐
│                     Central DatabaseFactory                            │
│           ├── LocalPostgresAdapter    (postgres.js / Docker)           │
│           ├── SupabasePostgresAdapter (Transaction Pooler / 6543)      │
│           └── PGliteAdapter           (Embedded Zero-Daemon for CI)    │
└────────────────────────────────────────────────────────────────────────┘
```

---

## ⚡ Quick Start (Local Development)

### 1. Prerequisites
- Node.js >= 20.x
- Docker & Docker Compose (optional for local PostgreSQL)

### 2. Environment Configuration
Clone the repository and copy the environment template:
```bash
cp .env.example .env
```

Ensure `.env` contains:
```ini
APP_DATABASE_MODE=local
LOCAL_DATABASE_URL=postgres://bricky:bricky_secure_dev_pass_2026@localhost:5432/bricky_db
AUTH_SECRET=bricky_development_jwt_secret_key_at_least_32_chars_long
DEFAULT_CURRENCY=BDT
DEFAULT_TIMEZONE=Asia/Dhaka
```

### 3. Start Local PostgreSQL with Docker Compose
```bash
docker compose up -d
```
*Initializes PostgreSQL 16 Alpine with `bricky_db` and healthchecks.*

### 4. Run Database Migrations & Seed
```bash
# Apply schema migrations via Drizzle
npx tsx src/lib/db/migrate.ts

# Populate Chart of Accounts, Residential Phases, Materials, and Admin users
npx tsx src/lib/db/seed.ts
```

### 5. Start Next.js Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Default Access Credentials

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Super Administrator** | `admin@bricky.construction` | `admin123456` | Full system, admin panel, database switching, branding |
| **Chief Accountant** | `accountant@bricky.construction` | `accountant123456` | Chart of accounts, journals, ledger, reconciliations, AP |

---

## 📊 Core Accounting Principles & Invariants

Bricky implements strict double-entry bookkeeping rules:

1. **Exact Decimal Precision**: All calculations use `decimal.js` with `ROUND_HALF_UP` and exact PostgreSQL `NUMERIC(18, 4)`. No floating-point math is ever used for money.
2. **Balanced Journal Requirement**:
   $$\sum \text{Debits} = \sum \text{Credits}$$
   Transactions cannot be posted if debits do not match credits to within 0.0001 BDT.
3. **Immutability of Posted Records**: Once a journal entry is marked `POSTED`, individual line items cannot be modified or deleted. To correct an error, the system creates an explicit `REVERSED` transaction referencing the original.
4. **Automated Journal Posting**:
   - **Direct Expense**: `Dr. Construction Phase Expense (5xxxx)` / `Cr. Cash or Bank (10100/10200)`
   - **Supplier Invoice**: `Dr. Raw Materials Inventory (10300)` / `Cr. Accounts Payable (20100)`
   - **Supplier Payment**: `Dr. Accounts Payable (20100)` / `Cr. Cash or Bank (10100/10200)`
   - **Contractor Milestone**: `Dr. Contractor Expense (50200)` / `Cr. Advance Recovery (10400)`, `Cr. Retention Payable (20300)`, `Cr. Contractor Payable (20200)`
   - **Capital Injection**: `Dr. Cash or Bank (10100/10200)` / `Cr. Owner's Equity (30100)`

---

## 🏗️ 12 Construction Phases Catalog

Every construction expense and budget item maps directly to standard residential building phases:
1. `Site Preparation`
2. `Excavation & Earthwork`
3. `Foundation & Substructure`
4. `Structural Concrete & Frame`
5. `Brickwork & Masonry`
6. `Roofing & Waterproofing`
7. `Sanitary & Plumbing`
8. `Electrical & Wiring`
9. `Plastering & Rendering`
10. `Flooring & Tiling`
11. `Painting & Coating`
12. `Doors, Windows & Finishing`

---

## 🗄️ Database Architecture & Drizzle ORM

### Unified Drizzle Access
All 29 tables across accounting, operations, and administration are managed through **Drizzle ORM**. The admin panel uses the exact same repository layer as the core accounting modules.

### Dual Provider Strategy & Switching
- **Local PostgreSQL**: Direct socket or port 5432 using `postgres.js`.
- **Supabase PostgreSQL**: Managed Supabase database using connection pooling (Port `6543` / `prepare: false`).
- **Data Separation**: Local and Supabase databases are independent. Switching providers in the admin panel directs queries to the chosen environment without performing silent sync or unconfirmed data migration.

### Database Commands
```bash
# Generate SQL migrations after schema changes
npm run db:generate

# Apply pending SQL migrations
npm run db:migrate

# Seed standard accounts and initial project data
npm run db:seed

# Inspect database schema via Drizzle Studio
npm run db:studio
```

---

## 🚀 Supabase Production Configuration

To deploy Bricky to production with Supabase:

1. Create a new project in [Supabase](https://supabase.com).
2. Retrieve the **Transaction Pooler Connection String** from **Project Settings > Database > Connection String** (select *Transaction mode*, port `6543`).
3. Set the following environment variables in your hosting provider (e.g. Vercel):
   ```ini
   APP_DATABASE_MODE=supabase
   SUPABASE_DATABASE_URL=postgres://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?sslmode=require
   SUPABASE_URL=https://[PROJECT-REF].supabase.co
   SUPABASE_PUBLISHABLE_KEY=[ANON_KEY]
   SUPABASE_SERVICE_ROLE_KEY=[SERVICE_ROLE_KEY]
   STORAGE_MODE=supabase
   AUTH_PROVIDER=supabase
   AUTH_SECRET=[SECURE_RANDOM_STRING_AT_LEAST_32_BYTES]
   ```
4. Run migrations on Supabase:
   ```bash
   npx tsx src/lib/db/migrate.ts
   ```

---

## 🧪 Testing Suite

Bricky includes automated unit tests and real PostgreSQL integration tests running via Vitest:
```bash
# Run all tests
npm test

# Type checking
npm run typecheck

# Production build validation
npm run build
```

---

## 🔒 Security & Compliance

- **Role-Based Access Control (RBAC)**: Enforced server-side in all Server Actions and Route Handlers.
- **Credential Protection**: Database passwords and sensitive connection parameters are masked (`********`) across all UI views and audit logs.
- **Private Document Storage**: Construction invoices and receipts are stored in isolated directories / private Supabase buckets and served through an authenticated proxy route (`/api/storage`).
- **Audit Logging**: All administrative, branding, user, and financial reversal actions are appended to a tamper-evident audit log.
