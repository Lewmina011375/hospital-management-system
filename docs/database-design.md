# Database Design

Database Engine: **Microsoft SQL Server 2016 / 2017 / 2019 / 2022 / Express (SSMS / T-SQL)**
Schema file: `database/schema.sql`
Seed file: `database/seed.sql`
ER Diagram: `docs/er-diagram.png`

## Tables Overview

| # | Table | Purpose | Key Relationships |
| :--- | :--- | :--- | :--- |
| 1 | `roles` | System RBAC roles (7 roles) | Referenced by `users.role_id` |
| 2 | `departments` | Clinical & admin departments | Referenced by `users`, `doctors`, `appointments`, `admissions`, `employees` |
| 3 | `users` | Auth accounts & password resets | FK → `roles`, `departments` |
| 4 | `patients` | Patient demographics & baseline | Referenced by visits, EMR, labs, bills, docs |
| 5 | `patient_documents` | Attached reports/insurance/ID | FK → `patients`, `users` |
| 6 | `doctors` | Physician profiles & fees | FK → `users`, `departments` |
| 7 | `doctor_schedules` | Weekly consultation time slots | FK → `doctors` |
| 8 | `appointments` | Scheduled consultations | FK → `patients`, `doctors`, `departments` |
| 9 | `admissions` | Inpatient ward & bed tracking | FK → `patients`, `doctors`, `departments` |
| 10 | `medical_records` | EMR diagnoses & vitals | FK → `patients`, `doctors`, `appointments` |
| 11 | `prescriptions` | Medications per EMR visit | FK → `medical_records`, `patients`, `doctors` |
| 12 | `laboratory_tests` | Lab orders, samples & results | FK → `patients`, `doctors`, `users` |
| 13 | `medicines` | Pharmacy catalog & expiry dates | Referenced by `stock_movements`, `pharmacy_dispensing` |
| 14 | `stock_movements` | Inventory IN/OUT/EXPIRED log | FK → `medicines`, `users` |
| 15 | `pharmacy_dispensing` | Prescription fulfillment log | FK → `prescriptions`, `patients`, `medicines` |
| 16 | `bills` | Invoices & payment statuses | FK → `patients`, `appointments`, `admissions` |
| 17 | `bill_items` | Itemized invoice charges | FK → `bills` |
| 18 | `payments` | Receipts & payment methods | FK → `bills`, `patients`, `users` |
| 19 | `employees` | Non-physician & admin staff | FK → `users`, `departments` |
| 20 | `attendance` | Daily check-in/out records | FK → `employees`, `users` |
| 21 | `leave_records` | Employee leave approvals | FK → `employees`, `users` |
| 22 | `audit_logs` | Security & compliance trail | FK → `users` |
