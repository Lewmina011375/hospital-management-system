# Software Requirements Specification (SRS)

Derived directly from the **Hospital Management System Software Specification Document**.

## 1. Functional Requirements

| ID | Module | Capabilities |
| :--- | :--- | :--- |
| FR-3.1 | User Management | Login, logout, password reset/change, 7 user roles, RBAC enforcement |
| FR-3.2 | Patient Management | Register, update, search, view medical history, upload/attach documents |
| FR-3.3 | Doctor Management | Add doctor, update details, department assignment, schedule management |
| FR-3.4 | Appointment Management | Book, cancel, reschedule, status tracking, calendar view, conflict detection |
| FR-3.5 | Electronic Medical Records | Diagnosis, prescriptions, vitals, treatment history, clinical reports |
| FR-3.6 | Laboratory Management | Test requests, sample collection, result entry, printable report generation |
| FR-3.7 | Pharmacy Management | Medicine inventory, prescription processing, stock adjustments, expiry alerts |
| FR-3.8 | Billing System | Consultation, lab, pharmacy, and admission charges; invoices; payment recording; receipts |
| FR-3.9 | Staff Management | Employee registration, department assignment, attendance, leave records |
| FR-3.10 | Reports | Patient, appointment, revenue, pharmacy, laboratory, and staff reports |

## 2. Non-Functional Requirements
- **Performance**: Pooled SQL Server connections (`mssql`), indexed search keys, fast JSON responses.
- **Security**: `helmet` security headers, CORS restrictions, bcrypt password hashing (cost 10), JWT bearer auth, RBAC middleware, parameterized SQL queries, audit logs, 30-minute client inactivity session timeout.
- **Reliability**: Daily incremental backup and weekly full backup strategy; SQL Server ACID transactions.
- **Usability**: Clean responsive web UI supporting desktop, tablet, and mobile browsers with printable reports/receipts.

## 3. Hardware & Software Baseline
- **Server (min)**: Intel Core i5, 8 GB RAM, 256 GB SSD, Node.js 18+/22+, Microsoft SQL Server (SSMS), Windows Server/Linux.
- **Client**: Windows 10/11, Chrome / Edge / Firefox.
