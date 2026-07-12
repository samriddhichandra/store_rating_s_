# StoreScore — Store Rating Platform

A full-stack role-based store rating platform built with React, Express, PostgreSQL, and Sequelize.

Store Rating & Feedback Management Platform

A modern, high-density production Full-Stack web application featuring a unified single-login layout backed by deep Role-Based Access Control (RBAC). The application architecture separates system boundaries into a thread-safe Node.js/Express API layer utilizing a relational PostgreSQL architecture, paired with a highly reactive client single-page interface powered by Vite, ReactJS, and Tailwind CSS.

---

## Core Architecture Blueprint

```text
                               +-----------------------------+

                               |     React Client Single     |
                               |    Page Application (Vite)  |
                               +--------------+--------------+
                                              |
                                     Restful HTTPS Payload
                                              |
                                              ▼
                               +-----------------------------+

                               |      ExpressJS API Engine   |
                               +--------------+--------------+
                                              |
                     +------------------------+------------------------+

                     |                        |                        |
           [/api/auth/*]               [/api/admin/*]           [/api/platform/*]

                     |                        |                        |
         Authentication Router          Admin Control Router     Platform Data Router
         - Signups & Logins             - Metrics Engine         - Store Indexes
         - Credential Adjustments       - Account Provisioning   - Rating Matrix Ops

                     |                        |                        |
                     +------------------------+------------------------+
                                              |
                                     Sequelize ORM Layer
                                              |
                                              ▼
                               +-----------------------------+

                               |  PostgreSQL Database Engine |
                               +-----------------------------+
```

## Database Schema Relational Design

To preserve absolute relational integrity, prevent double-voting edge cases, and maintain fast query execution, the design maps data properties explicitly across three tightly linked entity tables:

```text
  +--------------------------+               +--------------------------+

  |          USERS           |               |          STORES          |
  +--------------------------+               +--------------------------+

  | id (UUID, PK)            |◄──────┐       | id (UUID, PK)            |◄──────┐
  | name (VARCHAR(60))       |       │       | name (VARCHAR(60))       |       │
  | email (VARCHAR, UNIQUE)  |       │       | email (VARCHAR)          |       │
  | password (VARCHAR(255))  |       │       | address (VARCHAR(400))   |       │
  | address (VARCHAR(400))   |       │       | ownerId (UUID, FK) ──────┼───┐   │
  | role (ENUM: Admin,       |       │       +--------------------------+   │   │
  |        Normal, Owner)    |       │                                      │   │
  +--------------------------+       │                                      │   │
               ▲                     │                                      │   │
               │                     │                                      │   │
  +------------┴-------------+       │                                      │   │

  |         RATINGS          |       │                                      │   │
  +--------------------------+       │                                      │   │

  | id (UUID, PK)            |       │                                      │   │
  | userId (UUID, FK) -------┼───────┘                                      │   │
  | storeId (UUID, FK) ------┼──────────────────────────────────────────────┘   │

  | rating_value (INT)       |                                                  │
  +--------------------------+                                                  │

  | INDEX: [userId, storeId] | (Composite Unique Constraint)                    │
  +--------------------------+                                                  │
               ▲                                                                │
               └────────────────────────────────────────────────────────────────┘
                          (ownerId references Users.id directly)
```

---

## Step-by-Step Installation & Boot Guide

### Prerequisites

* **Node.js**: Version 18.x or above installed locally.
* **PostgreSQL Engine**: Running database context instance.

### Part 1: Backend System Deployment

1. Navigate to the backend directory workspace line:

   ```bash
   cd backend
   ```
2. Install all strict runtime dependencies:

   ```bash
   npm install
   ```
3. Initialize your environment variables. Create a `.env` configuration file in the root of the `backend/` directory:

   ```env
   PORT=5000
   DATABASE_URL=postgres://your_postgres_username:your_password@localhost:5432/store_rating_db
   JWT_SECRET=super_secret_crypto_hash_key_12345
   NODE_ENV=development
   ```
4. Fire up the development environment listener server:

   ```bash
   npm run dev
   ```

   *The server console will boot on port `5000` and display `Database tables safely synced!`*.

### Part 2: Frontend Client Deployment

1. Open a fresh terminal tab, navigate back out to the root, and step into the frontend folder:

   ```bash
   cd ../frontend
   ```
2. Pull and verify the packages index layers:

   ```bash
   npm install
   ```
3. Boot up the Vite hot-reloading asset compiler workspace:

   ```bash
   npm run dev
   ```

   *The browser portal will initialize instantly at `http://localhost:5173/`*.

---

## Crucial Technical Rules Enforced

### 1. Unified Access Strategy (Single Login Matrix)

The layout handles authentication using a single entry route (`POST /api/auth/login`). The backend issues a signed JSON Web Token (JWT) containing the user’s immutable ID and system `role` properties. The React application captures this single response data state globally via a Context Engine and routes users immediately based on their role:

* **`Admin`** ➡️ Redirected automatically to the `/admin` Operations Console.
* **`Normal`** ➡️ Redirected automatically to the `/dashboard` Rating Center.
* **`Owner`** ➡️ Redirected automatically to the `/owner` Review Logs Dashboard.

### 2. Strict Input Form Constraints Validation

The codebase validates data lengths and structures on both the client (for a smooth user experience) and the database schema layer (to prevent data corruption):

* **Name**: Strictly locked between 20 and 60 characters minimum/maximum values.
* **Address**: Limited to a maximum of 400 characters.
* **Password**: Set between 8 and 16 characters, requiring at least one uppercase character and one special symbol (`/[!@#$%^&*()]/`).
* **Email**: Validated via a standard regex email pattern match.

### 3. Bulletproof Rating Actions (Atomic Upsert Mechanism)

To prevent users from skewing analytics by rating a store multiple times, the database model adds a **Composite Unique Constraint** across the columns `[userId, storeId]`.

Inside `platformController.js`, rating submissions use the atomic `findOrCreate()` query method. If a record already exists, it is updated in place instead of creating a duplicate entry. This handles the requirement to submit and modify ratings through a single, elegant backend pipeline.

---

## Key Architectural Design Decisions (Interview Q&A)

### Q: Why build with Express + Sequelize instead of raw SQL strings?

* **A**: Sequelize acts as an Object-Relational Mapper that helps prevent SQL injection vulnerabilities through parameterised binding by default. It also handles building complex SQL commands dynamically, such as calculating average values across multi-table `JOIN` statements, which speeds up development under short deadlines.

### Q: Why use client-side JavaScript filtering instead of API calls on every keystroke?

* **A**: Filtering the active state array directly in React avoids flooding the server with database queries on every single character change. This keeps the application highly responsive and fast for the user while protecting backend resources.

### Q: What is the core structural difference between a `401` and a `403` HTTP response error inside your RBAC middleware?

* **A**: `401 Unauthorized` means the request lacks a valid identity token (the system does not know who you are). `403 Forbidden` means the system knows exactly who you are, but your specific role permissions do not authorize you to access that resource lane.

---

## Recommended Deliverables Check-off Tracker

- [X] Relational Database Entity Model Blueprint Configuration mapping tables cleanly.
- [X] Unified RBAC Middleware security access pipeline checking incoming endpoints.
- [X] Password storage encryption engine using automated cryptographically salted hooks (`bcryptjs`).
- [X] Form parameters validating maximum and minimum values on both front/back stacks.
- [X] Interactive vector star rating system for Normal users.
- [X] Client-side sorting and search filters implemented across all dashboard displays.

## Features

- Public landing page with light/dark theme preference.
- Normal users can register, browse stores, search, submit or modify 1–5 ratings, and change their password.
- Store owners can view rating activity and their average store rating.
- Administrators can view totals, create users and stores, filter/sort listings, and view user details.
- Responsive dashboards with loading skeletons and accessible reduced-motion support.

## Screenshots

<img src="assests/Screenshot 2026-07-12 132321.png" alt="Screenshot 1" width="400"/>
<img src="assests/Screenshot 2026-07-12 141958.png" alt="Screenshot 2" width="400"/>
<img src="assests/Screenshot 2026-07-12 142527.png" alt="Screenshot 3" width="400"/>
<img src="assests/Screenshot 2026-07-12 144254.png" alt="Screenshot 4" width="400"/>
<img src="assests/Screenshot 2026-07-12 144311.png" alt="Screenshot 5" width="400"/>
<img src="assests/Screenshot 2026-07-12 144328.png" alt="Screenshot 6" width="400"/>
<img src="assests/Screenshot 2026-07-12 144408.png" alt="Screenshot 7" width="400"/>

## Tech stack

- Frontend: React, Vite, Tailwind CSS, Axios, Lucide icons
- Backend: Express, Sequelize, JWT, bcrypt
- Database: PostgreSQL

## Run locally

1. Configure `backend/.env`:

   ```env
   PORT=5000
   DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
   JWT_SECRET=replace-with-a-long-random-secret
   ```
2. Start the backend:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```
3. Seed demo data (optional):

   ```powershell
   npm run seed
   ```
4. Start the frontend in a second terminal:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

## Demo credentials

All seeded accounts use `DemoPass@1`.

| Role          | Email                       |
| ------------- | --------------------------- |
| Administrator | `admin@demo.local`        |
| Store owner   | `owner.amelia@demo.local` |
| Normal user   | `user01@demo.local`       |

The seed is idempotent: running it again reuses the same records and refreshes demo ratings.

## Validation rules

- Name: 20–60 characters
- Address: up to 400 characters
- Password: 8–16 characters, at least one uppercase letter and special character
- Ratings: whole numbers from 1 to 5
-
