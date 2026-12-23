# Web-Based Inventory Management System

A full-stack, role-based inventory tracking and stock-audit web application built with **Angular 22**, **Spring Boot 3.2.5 (Java 17)**, **Spring Security (JWT)**, **Spring Data JPA / Hibernate**, **Apache ECharts**, and **MySQL 8**.

Developed as an **MCA (3rd Semester) Mini Project** — Academic Session **2026–27**.

---

## Project Overview

Small offices, labs, and retail operations often manage inventory using paper registers or scattered spreadsheets, leading to calculation errors, untracked stock issues, and surprise stockouts. This application centralizes master catalog data, enforces strict Stock-In/Stock-Out rules, records a permanent transaction audit trail, highlights low-stock items automatically, and visualizes live inventory health.

---

## Key Features

| Module | Capabilities |
| :--- | :--- |
| **Authentication & RBAC** | Stateless JWT authentication with BCrypt password hashing and two roles: `ROLE_ADMIN` and `ROLE_STAFF`. |
| **Analytics Dashboard** | Live KPI summary cards, low-stock alerts, and **Apache ECharts** visualizations (category-wise stock bar & product distribution donut charts). |
| **Master Data Management** | CRUD operations for **Categories**, **Suppliers**, and **Products** with unique SKU validation and search filtering (`ADMIN` write access). |
| **Stock-In & Stock-Out** | Transactional quantity updates preventing negative stock (`400 Bad Request` on insufficient stock), plus backend admin adjustment endpoint (`POST /api/stock/adjust`). |
| **Transaction Audit Trail** | Chronological log capturing transaction type (`STOCK_IN`, `STOCK_OUT`, `ADJUSTMENT`), quantity, previous/new stock balances, reference note, user, and timestamp. |
| **Inventory Reports** | Live tabular views including a **Low Stock** filter highlighting products where `currentStock <= minStockLevel`. |
| **Error Handling** | Centralized `@RestControllerAdvice` exception handler returning clean HTTP `400`, `401`, `403`, and `404` JSON responses. |

---

## Architecture

```text
Angular 22 Frontend (Angular Material + Apache ECharts + Standalone Components)
        │  REST API + JWT Bearer Interceptor (configurable environment.apiUrl)
        ▼
Spring Boot 3.2.5 Backend (Spring Security + JPA / Hibernate + Bean Validation)
        │  JDBC / SSL (mysql-connector-j)
        ▼
MySQL 8 Database (or MySQL-compatible TiDB Cloud Starter)
```

---

## Tech Stack

- **Frontend:** Angular 22, TypeScript 6, Angular Material, Apache ECharts (`ngx-echarts`), RxJS
- **Backend:** Java 17, Spring Boot 3.2.5, Spring Security, Spring Data JPA / Hibernate, JJWT `0.12.5`, Bean Validation, Lombok
- **Database:** MySQL 8 (cloud-ready with **TiDB Cloud Starter** over TLS)
- **Containerization & Hosting:** Multi-stage Docker (`Dockerfile`), Render (Docker Web Service + Static Site)

---

## Project Structure

```text
inventory-management-system/
├── inventory-backend/              # Spring Boot 3.2.5 REST API (Port 8080)
│   ├── src/main/java/com/inventory/
│   │   ├── config/                 # DataInitializer (default users), SecurityConfig (JWT + dynamic CORS)
│   │   ├── controller/             # Auth, Category, Supplier, Product, Stock, Dashboard, Health
│   │   ├── dto/                    # Request & response DTOs
│   │   ├── entity/                 # User, Category, Supplier, Product, StockTransaction, Role
│   │   ├── exception/              # GlobalExceptionHandler & custom exceptions
│   │   ├── repository/             # Spring Data JPA repositories
│   │   ├── security/               # JwtTokenProvider, JwtAuthenticationFilter, CustomUserDetails
│   │   └── service/                # Business logic & transactional stock updates
│   ├── src/main/resources/
│   │   └── application.properties  # Env-var driven config with localhost defaults
│   ├── Dockerfile                  # Multi-stage Maven + Temurin 17 JRE build
│   ├── .dockerignore
│   └── pom.xml
├── inventory-frontend/             # Angular 22 SPA (Port 4200)
│   ├── scripts/set-env.mjs         # Injects API_URL env var at build time for cloud deployment
│   ├── src/
│   │   ├── app/                    # Auth, Layout, Dashboard, Categories, Suppliers, Products, Stock, Transactions, Reports
│   │   └── environments/           # environment.ts (dev) & environment.prod.ts (prod)
│   ├── angular.json
│   └── package.json
├── start-backend.bat               # Windows helper script for isolated JDK terminal
├── render.yaml                     # Render Blueprint reference
├── .gitignore
└── README.md
```

---

## Default Seeded Accounts

Automatically created on startup by `DataInitializer.java` (if not already present):

| Role | Username | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `admin123` | Full access (Master CRUD, Stock-In/Out, Reports, Transactions) |
| **Staff Member** | `staff` | `staff123` | View catalog, Stock-In/Out, Dashboard, Reports, Transactions |

> **Security Note:** Change default credentials and set a strong `APP_JWT_SECRET` (at least 32+ characters for HS256) before using outside academic demonstration.

---

## Local Setup & Execution

### Prerequisites
- **Java JDK 17+** (or JDK 21) and **Apache Maven 3.9+**
- **Node.js 22+** and **npm**
- **MySQL 8** running on `localhost:3306`

### 1. Start Backend (`inventory-backend/`, Port `8080`)
```bash
cd inventory-backend
mvn spring-boot:run
# Verify: http://localhost:8080/api/health
```
Default local database (`inventory_db`) is created automatically via `createDatabaseIfNotExist=true`, and Hibernate creates tables + `DataInitializer` seeds `admin` and `staff`.

### 2. Start Frontend (`inventory-frontend/`, Port `4200`)
```bash
cd inventory-frontend
npm install
npx ng serve --port 4200
# Open: http://localhost:4200/login
```

---

## Cloud Deployment (TiDB Cloud MySQL + Render)

1. **Create a Free MySQL-compatible Database ([TiDB Cloud Starter](https://tidbcloud.com/)):**
   - Free tier requires no credit card and supports standard MySQL JDBC (`mysql-connector-j`).
   - Copy the JDBC host, port (`4000`), username, password, and database name (`inventory_db` or `test`).
2. **Deploy Backend on [Render](https://render.com) (`New + → Web Service`, Docker):**
   - **Root Directory:** `inventory-backend`
   - **Runtime:** Docker *(auto-detects `Dockerfile`)*
   - **Instance Type:** Free
   - **Environment Variables:**
     - `SPRING_DATASOURCE_URL` = `jdbc:mysql://<host>:4000/<db>?sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3`
     - `SPRING_DATASOURCE_USERNAME` = `<tidb-username>`
     - `SPRING_DATASOURCE_PASSWORD` = `<tidb-password>`
     - `APP_JWT_SECRET` = `<random-string-at-least-32-chars>`
     - `APP_CORS_ALLOWED_ORIGINS` = `https://<your-frontend-url>.onrender.com`
3. **Deploy Frontend on [Render](https://render.com) (`New + → Static Site`):**
   - **Root Directory:** `inventory-frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist/inventory-frontend/browser`
   - **Environment Variables:**
     - `NODE_VERSION` = `22.14.0`
     - `API_URL` = `https://<your-backend-url>.onrender.com/api`
   - **Redirects/Rewrites:** `/*` → `/index.html` (`Rewrite`)

> **Free-Tier Note:** Render free Docker web services sleep after ~15 minutes of inactivity (30–60s cold start for JVM). Open `/api/health` and the frontend URL a few minutes before a live demonstration.

---

## Testing Summary

Verified end-to-end across live Spring Boot 3.2.5, MySQL 8.0.40, and Angular 22 via a 16-case automated Python `unittest` suite (**16/16 passed in 0.963s**) covering JWT login, bad-password `401`, missing-token `401`, Staff RBAC `403`, Category/Supplier/Product CRUD & duplicate SKU blocking, Stock-In/Out & negative-stock blocking, Admin stock adjustment, low-stock threshold queries, transaction audit order, dashboard KPIs/charts, and bean validation (`400`).

---

## Known Limitations & Future Scope

- Dedicated User Management (`/api/users`) UI and Stock Adjustment Angular form (backend `POST /api/stock/adjust` is already implemented)
- CSV/PDF export for reports and transaction logs
- Barcode/QR scanning, multi-warehouse support, purchase orders, and email low-stock alerts

---

## Academic Details

- **Student:** Deepak Pant (Roll No. `2509960140024`)
- **Course:** Master of Computer Applications (MCA), 3rd Semester (`2025–2027` Batch)
- **Institution:** Techno Institute of Management Sciences, Lucknow (affiliated to AKTU, Lucknow)
- **Project Guide:** Er. Ashish Nigam, Associate Professor, Dept. of Computer Applications
- **Internship Organization:** Veloce Apparel Trades Limited (`04-06-2026` to `16-07-2026`)
- **GitHub:** [@Deepakpant24](https://github.com/Deepakpant24)
