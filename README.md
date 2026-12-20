# Hospital Management System (HMS)

Full-stack Hospital Management System built in accordance with the Software Specification Document using **React 19 + Vite**, **Node.js + Express 5**, and **Microsoft SQL Server (SSMS)**.

## Key Features
- **Authentication & RBAC**: Secure JWT authentication, bcrypt password hashing, password reset flow, automatic session timeout (30 min inactivity), audit logging, and 7 hospital roles (`Administrator`, `Doctor`, `Nurse`, `Receptionist`, `Laboratory Staff`, `Pharmacist`, `Accountant`).
- **Patient Management**: Registration, search/filtering, profile editing, inpatient/outpatient classification, medical history, and document attachment.
- **Doctor Management**: Physician directory, department assignment, consultation fees, and weekly schedule slot management.
- **Appointment Scheduling**: Conflict-checked booking, status tracking, cancellation, and monthly calendar view.
- **Electronic Medical Records (EMR)**: Diagnoses, vitals, treatment plans, clinical summaries, and prescriptions.
- **Laboratory Management**: Diagnostic test requests, sample collection tracking, result entry, and printable reports.
- **Pharmacy Management**: Medicine inventory, stock movements, expiry alerts (≤ 30 days), low-stock alerts, and pending prescription queue.
- **Billing & Payments**: Multi-category invoices (consultation, lab, pharmacy, admission), tax/discount calculation, partial/full payment recording, and printable receipts.
- **Staff Management**: Employee registry, shift/department assignment, daily attendance logging, and leave approval workflows.
- **Reports & Analytics**: Dashboard KPI summary plus patient, appointment, revenue, pharmacy, laboratory, and staff reports.

## Project Structure
```text
hospital-management-system/
├── client/       # React 19 + Vite frontend
├── server/       # Node.js + Express 5 REST API
├── database/     # SQL Server (SSMS) T-SQL schema, seed data, and migrations
├── docs/         # Proposal, SRS, architecture, DB design, ER diagram, API docs
└── tests/        # Automated API/integration tests and manual test cases
```

## Quick Start

### 1. Database Setup (Microsoft SQL Server / SSMS)
1. Open **SQL Server Management Studio (SSMS)** and connect to your SQL Server instance (e.g. `localhost` or `.\SQLEXPRESS`).
2. Open [`database/schema.sql`](database/schema.sql) and click **Execute (`F5`)**. This creates `hospital_management_system` and all 22 tables.
3. Open [`database/seed.sql`](database/seed.sql) and click **Execute (`F5`)**. This loads demo users, patients, doctors, appointments, labs, pharmacy alerts, billing, and staff records.
4. *(Optional)* Run `database/migrations/001_initial_schema.sql` and `002_audit_logs_and_indexes.sql` to record migration versions and composite indexes.

> **SQL Server Tip**: Make sure **TCP/IP** is enabled in SQL Server Configuration Manager and **SQL Server Authentication** is enabled if connecting with `DB_USER=sa`.

### 2. Backend Setup
```bash
cd server
copy .env.example .env
# Update DB_HOST, DB_INSTANCE (e.g. SQLEXPRESS if needed), DB_USER, DB_PASSWORD, and JWT_SECRET in .env
npm run dev
```
The API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Frontend Setup
```bash
cd client
copy .env.example .env
npm run dev
```
The web app runs on `http://localhost:5173`.

## Demo Credentials (after running `database/seed.sql`)
All seeded accounts use the password: **`Password@123`**

| Role | Username | Email | Name |
| :--- | :--- | :--- | :--- |
| Administrator | `admin` | `admin@hms.local` | Dilani Rajapaksa |
| Doctor | `dr.perera` | `nimal.perera@hms.local` | Dr. Nimal Perera |
| Doctor | `dr.fernando` | `ishara.fernando@hms.local` | Dr. Ishara Fernando |
| Doctor | `dr.silva` | `ruwan.silva@hms.local` | Dr. Ruwan Silva |
| Nurse | `nurse.chamari` | `chamari.senanayake@hms.local` | Chamari Senanayake |
| Receptionist | `reception` | `tharushi.gunawardena@hms.local` | Tharushi Gunawardena |
| Laboratory Staff | `labtech` | `nuwan.dissanayake@hms.local` | Nuwan Dissanayake |
| Pharmacist | `pharmacist` | `sewwandi.karunaratne@hms.local` | Sewwandi Karunaratne |
| Accountant | `accountant` | `chathura.wijesinghe@hms.local` | Chathura Wijesinghe |

## Testing & Build
```bash
# Run automated backend smoke & integration tests
npm test

# Build frontend for production
npm run build:client

# Lint frontend code
npm run lint:client
```
