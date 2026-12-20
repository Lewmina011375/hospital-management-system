# System Architecture

## 1. Layered Architecture (Spec Section 5)
```text
Presentation Layer  (client/)
   React 19 + Vite SPA, React Router 7, Context API, Axios
        │  HTTP / JSON + JWT Bearer Token
        ▼
Application Layer   (server/src/routes, middleware, controllers, validators)
   Express 5 REST API, Helmet, CORS, Auth & RBAC Middleware, Input Validation
        │
        ▼
Business Logic Layer (server/src/services)
   Auth, Patient History Aggregation, Appointment Conflict Checking,
   Invoice Totals & Payment Reconciliation, Dashboard & Analytical Reports
        │
        ▼
Database Layer      (server/src/models, database/)
   Microsoft SQL Server (mssql pool), Parameterized T-SQL, Foreign Keys & Indexes
```

## 2. Security Architecture
- Passwords hashed with `bcryptjs` (never returned in API responses).
- JWT tokens signed with `JWT_SECRET` and verified on every protected route.
- Role guards enforced on both backend routes (`roleMiddleware`) and frontend navigation/routes (`ProtectedRoute`).
- Critical mutations recorded in `audit_logs`.
- Frontend automatically logs out after `SESSION_TIMEOUT_MINUTES` of inactivity or on HTTP `401`.

## 3. Backup & Recovery Strategy
- **Daily Backup**: Scheduled SQL Server differential/full backup via SSMS Maintenance Plan or SQL Server Agent (`BACKUP DATABASE hospital_management_system TO DISK = '...'`).
- **Weekly Full Backup**: Archived encrypted `.bak` backup with schema + audit logs.
- **Recovery Plan**: Restore latest full `.bak` via SSMS (`RESTORE DATABASE`), apply transaction log backups if using Full recovery model, and verify row integrity across `patients`, `bills`, and `payments`.
