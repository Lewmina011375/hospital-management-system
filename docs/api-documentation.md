# API Documentation

Base URL: `http://localhost:5000/api`
All responses follow a standard envelope:
```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```
Protected endpoints require `Authorization: Bearer <JWT_TOKEN>`.

## Health
- `GET /api/health` — Public API health status.

## Auth (`/api/auth`)
- `POST /login` — Authenticate using `{ username, password }`.
- `POST /register` — Self-register a new non-admin staff account (`{ full_name, username, email, phone?, role?, password }`).
- `POST /forgot-password` — Request a reset token by `{ email }`.
- `POST /reset-password` — Reset password using `{ token, newPassword }`.
- `POST /logout` *(auth)* — Record logout audit event.
- `GET /me` *(auth)* — Fetch current user profile.
- `PUT /change-password` *(auth)* — Change password for current user.
- `GET /roles` *(auth)* — List available RBAC roles.
- `GET /audit-logs` *(Admin)* — Retrieve recent security audit logs.

## Patients (`/api/patients`)
- `GET /` — List/search patients (`?search=&patient_type=`).
- `GET /:id` — Patient profile with medical records, appointments, labs, documents, admissions.
- `POST /` — Register patient.
- `PUT /:id` — Update patient information.
- `DELETE /:id` *(Admin)* — Soft-delete patient.
- `POST /:id/documents` — Attach document metadata.

## Doctors (`/api/doctors`)
- `GET /departments` — List active departments.
- `GET /` — List/filter doctors.
- `GET /:id` — Doctor details and weekly schedule slots.
- `POST /` *(Admin)* — Add doctor.
- `PUT /:id` — Update doctor details.
- `POST /:id/schedules` — Add schedule slot.
- `DELETE /:id/schedules/:scheduleId` — Delete schedule slot.

## Appointments (`/api/appointments`)
- `GET /` — Filter by `?date=&status=&doctor_id=&patient_id=`.
- `GET /:id` — Appointment details.
- `POST /` — Book appointment (returns `409` on doctor slot conflict).
- `PUT /:id` — Reschedule or update status.
- `PATCH /:id/cancel` — Cancel appointment.

## Medical Records (`/api/medical-records`)
- `GET /` — Search/list EMR visits with prescriptions.
- `GET /prescriptions/pending` — Pending pharmacy prescriptions.
- `GET /:id` — Single EMR visit.
- `POST /` — Create medical record and linked prescriptions.

## Laboratory (`/api/laboratory`)
- `GET /` — List lab tests (`?status=&patient_id=&search=`).
- `GET /:id` — Single lab test.
- `POST /` — Request new lab test.
- `PATCH /:id/collect-sample` — Mark sample collected.
- `PUT /:id/result` — Record result value, notes, and completion status.

## Pharmacy (`/api/pharmacy`)
- `GET /` — List medicines (`?search=&category=&alert=low|expiry`).
- `POST /` — Add medicine batch.
- `PUT /:id` — Update medicine details.
- `POST /:id/stock` — Record `IN` / `OUT` / `EXPIRED` / `ADJUSTMENT` stock movement.
- `GET /movements` — Stock movement audit history.
- `POST /dispense` — Dispense prescription and decrement inventory.

## Billing (`/api/billing`)
- `GET /` — List invoices (`?status=&patient_id=`).
- `GET /payments` — List recorded payments.
- `GET /:id` — Full invoice with line items and payments.
- `POST /` — Create itemized invoice.
- `POST /:id/payments` — Record payment and auto-update `Unpaid`/`Partial`/`Paid` status.

## Staff (`/api/staff`)
- `GET /` — List employees.
- `POST /` *(Admin)* — Register employee.
- `GET /attendance` — View attendance logs.
- `POST /attendance` — Record/update daily attendance.
- `GET /leaves` — List leave requests.
- `POST /leaves` — Submit leave request.
- `PATCH /leaves/:id` *(Admin)* — Approve or reject leave request.

## Reports (`/api/reports`)
- `GET /dashboard` — KPI summary for dashboard cards and alerts.
- `GET /patients` — Patient demographics and recent registrations.
- `GET /appointments` — Status and department breakdowns.
- `GET /revenue` — Billing totals, payment methods, and charge categories.
- `GET /pharmacy` — Inventory valuation, low-stock, and expiry lists.
- `GET /laboratory` — Lab test counts and fees by status/category.
- `GET /staff` — Staff counts by department, status, and today's attendance.
