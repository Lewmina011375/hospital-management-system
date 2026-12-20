# Test Cases — Hospital Management System (HMS)

| ID | Module | Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| TC-01 | Health | `GET /api/health` | Returns HTTP `200` with `success: true`, `status: ok` | Automated |
| TC-02 | Security | Request protected route without JWT token | Returns HTTP `401` Authentication required | Automated |
| TC-03 | Security | Request protected route with invalid JWT | Returns HTTP `401` Invalid token | Automated |
| TC-04 | Auth | `POST /api/auth/login` with empty payload | Returns HTTP `400` Validation failed with field errors | Automated |
| TC-05 | Auth | `POST /api/auth/login` with valid credentials | Returns JWT token, user role, and session timeout config | Manual (DB) |
| TC-06 | Auth | Inactivity exceeds 30 minutes | Client automatically clears session and redirects to `/login` | Manual |
| TC-07 | Patients | Register patient with missing required fields | Returns HTTP `400` validation errors | Automated |
| TC-08 | Patients | Search patient by name/code/phone | Returns matching active patients | Manual (DB) |
| TC-09 | Patients | View patient details + attach document | Displays EMR, appointments, labs, admissions, and new document | Manual (DB) |
| TC-10 | Doctors | Create doctor and add weekly schedule slot | Slot appears sorted by weekday under doctor profile | Manual (DB) |
| TC-11 | Appointments | Book overlapping slot for same doctor/date/time | Returns HTTP `409` conflict error | Manual (DB) |
| TC-12 | Appointments | Cancel appointment and view calendar | Status updates to `Cancelled`; calendar reflects remaining slots | Manual (DB) |
| TC-13 | EMR | Save medical record with multiple prescriptions | Record saved; prescriptions appear in pharmacy pending queue | Manual (DB) |
| TC-14 | Lab | Request test → collect sample → enter result | Status transitions `Requested` → `Sample Collected` → `Completed` | Manual (DB) |
| TC-15 | Pharmacy | Filter low stock and expiring ≤ 30 days | Highlights alerts on Medicine List and Dashboard | Manual (DB) |
| TC-16 | Billing | Create invoice with consultation + lab + tax | Accurate subtotal, tax, discount, and total calculated | Manual (DB) |
| TC-17 | Billing | Record partial payment then remaining balance | Status transitions `Unpaid` → `Partial` → `Paid`; receipt prints | Manual (DB) |
| TC-18 | Staff | Mark attendance & approve pending leave | Upserts daily record and transitions leave to `Approved` | Manual (DB) |
| TC-19 | Reports | View patient, revenue, and pharmacy reports | Aggregations match database records and print cleanly | Manual (DB) |
| TC-20 | Routing | Request unknown API route | Returns HTTP `404` JSON error envelope | Automated |
