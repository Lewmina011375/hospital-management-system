-- ============================================================
-- Hospital Management System (HMS) - Microsoft SQL Server Schema
-- Ready to run directly in SQL Server Management Studio (SSMS)
-- Compatible with SQL Server 2016 / 2017 / 2019 / 2022 / Express
-- ============================================================

IF DB_ID(N'hospitalDB') IS NULL
BEGIN
  CREATE DATABASE hospitalDB;
END
GO

USE hospitalDB;
GO

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- ------------------------------------------------------------
-- Clean drop (reverse dependency order for safe re-execution)
-- ------------------------------------------------------------
IF OBJECT_ID(N'dbo.audit_logs', N'U') IS NOT NULL DROP TABLE dbo.audit_logs;
IF OBJECT_ID(N'dbo.leave_records', N'U') IS NOT NULL DROP TABLE dbo.leave_records;
IF OBJECT_ID(N'dbo.attendance', N'U') IS NOT NULL DROP TABLE dbo.attendance;
IF OBJECT_ID(N'dbo.employees', N'U') IS NOT NULL DROP TABLE dbo.employees;
IF OBJECT_ID(N'dbo.payments', N'U') IS NOT NULL DROP TABLE dbo.payments;
IF OBJECT_ID(N'dbo.bill_items', N'U') IS NOT NULL DROP TABLE dbo.bill_items;
IF OBJECT_ID(N'dbo.bills', N'U') IS NOT NULL DROP TABLE dbo.bills;
IF OBJECT_ID(N'dbo.pharmacy_dispensing', N'U') IS NOT NULL DROP TABLE dbo.pharmacy_dispensing;
IF OBJECT_ID(N'dbo.stock_movements', N'U') IS NOT NULL DROP TABLE dbo.stock_movements;
IF OBJECT_ID(N'dbo.medicines', N'U') IS NOT NULL DROP TABLE dbo.medicines;
IF OBJECT_ID(N'dbo.laboratory_tests', N'U') IS NOT NULL DROP TABLE dbo.laboratory_tests;
IF OBJECT_ID(N'dbo.prescriptions', N'U') IS NOT NULL DROP TABLE dbo.prescriptions;
IF OBJECT_ID(N'dbo.medical_records', N'U') IS NOT NULL DROP TABLE dbo.medical_records;
IF OBJECT_ID(N'dbo.admissions', N'U') IS NOT NULL DROP TABLE dbo.admissions;
IF OBJECT_ID(N'dbo.appointments', N'U') IS NOT NULL DROP TABLE dbo.appointments;
IF OBJECT_ID(N'dbo.doctor_schedules', N'U') IS NOT NULL DROP TABLE dbo.doctor_schedules;
IF OBJECT_ID(N'dbo.doctors', N'U') IS NOT NULL DROP TABLE dbo.doctors;
IF OBJECT_ID(N'dbo.patient_documents', N'U') IS NOT NULL DROP TABLE dbo.patient_documents;
IF OBJECT_ID(N'dbo.patients', N'U') IS NOT NULL DROP TABLE dbo.patients;
IF OBJECT_ID(N'dbo.users', N'U') IS NOT NULL DROP TABLE dbo.users;
IF OBJECT_ID(N'dbo.departments', N'U') IS NOT NULL DROP TABLE dbo.departments;
IF OBJECT_ID(N'dbo.roles', N'U') IS NOT NULL DROP TABLE dbo.roles;
GO

-- ------------------------------------------------------------
-- 1. Roles
-- ------------------------------------------------------------
CREATE TABLE dbo.roles (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  name NVARCHAR(50) NOT NULL UNIQUE,
  description NVARCHAR(255) NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

-- ------------------------------------------------------------
-- 2. Departments
-- ------------------------------------------------------------
CREATE TABLE dbo.departments (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  name NVARCHAR(100) NOT NULL UNIQUE,
  code NVARCHAR(20) NOT NULL UNIQUE,
  description NVARCHAR(MAX) NULL,
  phone NVARCHAR(30) NULL,
  is_active BIT NOT NULL DEFAULT 1,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

-- ------------------------------------------------------------
-- 3. Users (Authentication & RBAC)
-- ------------------------------------------------------------
CREATE TABLE dbo.users (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  username NVARCHAR(60) NOT NULL UNIQUE,
  email NVARCHAR(120) NOT NULL UNIQUE,
  password_hash NVARCHAR(255) NOT NULL,
  full_name NVARCHAR(120) NOT NULL,
  phone NVARCHAR(30) NULL,
  role_id INT NOT NULL,
  department_id INT NULL,
  is_active BIT NOT NULL DEFAULT 1,
  last_login_at DATETIME2 NULL,
  reset_token NVARCHAR(255) NULL,
  reset_token_expires_at DATETIME2 NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES dbo.roles(id),
  CONSTRAINT fk_users_department FOREIGN KEY (department_id) REFERENCES dbo.departments(id) ON DELETE SET NULL
);
CREATE INDEX idx_users_role ON dbo.users(role_id);
CREATE INDEX idx_users_active ON dbo.users(is_active);
GO

-- ------------------------------------------------------------
-- 4. Patients
-- ------------------------------------------------------------
CREATE TABLE dbo.patients (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  patient_code NVARCHAR(30) NOT NULL UNIQUE,
  first_name NVARCHAR(80) NOT NULL,
  last_name NVARCHAR(80) NOT NULL,
  date_of_birth DATE NOT NULL,
  gender NVARCHAR(10) NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
  blood_group NVARCHAR(5) NULL CHECK (blood_group IS NULL OR blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  phone NVARCHAR(30) NOT NULL,
  email NVARCHAR(120) NULL,
  address NVARCHAR(MAX) NULL,
  city NVARCHAR(80) NULL,
  emergency_contact_name NVARCHAR(120) NULL,
  emergency_contact_phone NVARCHAR(30) NULL,
  allergies NVARCHAR(MAX) NULL,
  chronic_conditions NVARCHAR(MAX) NULL,
  patient_type NVARCHAR(20) NOT NULL DEFAULT 'Outpatient' CHECK (patient_type IN ('Outpatient', 'Inpatient')),
  registered_by INT NULL,
  is_active BIT NOT NULL DEFAULT 1,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_patients_registered_by FOREIGN KEY (registered_by) REFERENCES dbo.users(id) ON DELETE SET NULL
);
CREATE INDEX idx_patients_name ON dbo.patients(last_name, first_name);
CREATE INDEX idx_patients_phone ON dbo.patients(phone);
CREATE INDEX idx_patients_type ON dbo.patients(patient_type);
GO

-- ------------------------------------------------------------
-- 5. Patient Documents
-- ------------------------------------------------------------
CREATE TABLE dbo.patient_documents (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  patient_id INT NOT NULL,
  title NVARCHAR(150) NOT NULL,
  document_type NVARCHAR(30) NOT NULL DEFAULT 'Other'
    CHECK (document_type IN ('ID', 'Insurance', 'Lab Report', 'Prescription', 'Imaging', 'Consent', 'Other')),
  file_name NVARCHAR(255) NOT NULL,
  file_url NVARCHAR(500) NOT NULL,
  notes NVARCHAR(MAX) NULL,
  uploaded_by INT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_patient_docs_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_patient_docs_user FOREIGN KEY (uploaded_by) REFERENCES dbo.users(id) ON DELETE SET NULL
);
CREATE INDEX idx_patient_docs_patient ON dbo.patient_documents(patient_id);
GO

-- ------------------------------------------------------------
-- 6. Doctors
-- ------------------------------------------------------------
CREATE TABLE dbo.doctors (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  doctor_code NVARCHAR(30) NOT NULL UNIQUE,
  user_id INT NULL,
  first_name NVARCHAR(80) NOT NULL,
  last_name NVARCHAR(80) NOT NULL,
  specialization NVARCHAR(120) NOT NULL,
  qualification NVARCHAR(200) NULL,
  license_number NVARCHAR(60) NOT NULL UNIQUE,
  department_id INT NULL,
  phone NVARCHAR(30) NOT NULL,
  email NVARCHAR(120) NOT NULL UNIQUE,
  consultation_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  years_experience INT NOT NULL DEFAULT 0,
  status NVARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'On Leave', 'Inactive')),
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_doctors_user FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE SET NULL,
  CONSTRAINT fk_doctors_department FOREIGN KEY (department_id) REFERENCES dbo.departments(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX uq_doctors_user_id ON dbo.doctors(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_doctors_dept ON dbo.doctors(department_id);
CREATE INDEX idx_doctors_status ON dbo.doctors(status);
GO

-- ------------------------------------------------------------
-- 7. Doctor Schedules
-- ------------------------------------------------------------
CREATE TABLE dbo.doctor_schedules (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  doctor_id INT NOT NULL,
  day_of_week NVARCHAR(15) NOT NULL
    CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  max_patients INT NOT NULL DEFAULT 20,
  room_number NVARCHAR(30) NULL,
  is_available BIT NOT NULL DEFAULT 1,
  CONSTRAINT fk_doctor_schedules_doctor FOREIGN KEY (doctor_id) REFERENCES dbo.doctors(id) ON DELETE CASCADE,
  CONSTRAINT uq_doctor_day_time UNIQUE (doctor_id, day_of_week, start_time)
);
GO

-- ------------------------------------------------------------
-- 8. Appointments
-- ------------------------------------------------------------
CREATE TABLE dbo.appointments (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  appointment_code NVARCHAR(30) NOT NULL UNIQUE,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  department_id INT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  status NVARCHAR(20) NOT NULL DEFAULT 'Scheduled'
    CHECK (status IN ('Scheduled', 'Checked In', 'Completed', 'Cancelled', 'No Show', 'Rescheduled')),
  reason NVARCHAR(255) NULL,
  notes NVARCHAR(MAX) NULL,
  created_by INT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_appointments_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_appointments_doctor FOREIGN KEY (doctor_id) REFERENCES dbo.doctors(id),
  CONSTRAINT fk_appointments_department FOREIGN KEY (department_id) REFERENCES dbo.departments(id) ON DELETE SET NULL,
  CONSTRAINT fk_appointments_created_by FOREIGN KEY (created_by) REFERENCES dbo.users(id) ON DELETE SET NULL
);
CREATE INDEX idx_appointments_date ON dbo.appointments(appointment_date);
CREATE INDEX idx_appointments_doctor_date ON dbo.appointments(doctor_id, appointment_date);
CREATE INDEX idx_appointments_patient ON dbo.appointments(patient_id);
CREATE INDEX idx_appointments_status ON dbo.appointments(status);
GO

-- ------------------------------------------------------------
-- 9. Admissions (Inpatient / Outpatient Management)
-- ------------------------------------------------------------
CREATE TABLE dbo.admissions (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  admission_code NVARCHAR(30) NOT NULL UNIQUE,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  department_id INT NULL,
  ward_name NVARCHAR(80) NOT NULL,
  bed_number NVARCHAR(30) NOT NULL,
  admission_date DATETIME2 NOT NULL,
  discharge_date DATETIME2 NULL,
  daily_charge DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  reason NVARCHAR(MAX) NULL,
  status NVARCHAR(20) NOT NULL DEFAULT 'Admitted' CHECK (status IN ('Admitted', 'Discharged', 'Transferred')),
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_admissions_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_admissions_doctor FOREIGN KEY (doctor_id) REFERENCES dbo.doctors(id),
  CONSTRAINT fk_admissions_department FOREIGN KEY (department_id) REFERENCES dbo.departments(id) ON DELETE SET NULL
);
CREATE INDEX idx_admissions_status ON dbo.admissions(status);
CREATE INDEX idx_admissions_patient ON dbo.admissions(patient_id);
GO

-- ------------------------------------------------------------
-- 10. Electronic Medical Records (EMR)
-- ------------------------------------------------------------
CREATE TABLE dbo.medical_records (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  record_code NVARCHAR(30) NOT NULL UNIQUE,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  appointment_id INT NULL,
  visit_date DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  chief_complaint NVARCHAR(255) NOT NULL,
  diagnosis NVARCHAR(MAX) NOT NULL,
  treatment_plan NVARCHAR(MAX) NULL,
  vitals_bp NVARCHAR(20) NULL,
  vitals_temp NVARCHAR(20) NULL,
  vitals_pulse NVARCHAR(20) NULL,
  vitals_weight NVARCHAR(20) NULL,
  report_summary NVARCHAR(MAX) NULL,
  follow_up_date DATE NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_medical_records_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_medical_records_doctor FOREIGN KEY (doctor_id) REFERENCES dbo.doctors(id),
  CONSTRAINT fk_medical_records_appointment FOREIGN KEY (appointment_id) REFERENCES dbo.appointments(id) ON DELETE NO ACTION
);
CREATE INDEX idx_medical_records_patient ON dbo.medical_records(patient_id);
CREATE INDEX idx_medical_records_date ON dbo.medical_records(visit_date);
GO

-- ------------------------------------------------------------
-- 11. Prescriptions
-- ------------------------------------------------------------
CREATE TABLE dbo.prescriptions (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  medical_record_id INT NOT NULL,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  medicine_name NVARCHAR(150) NOT NULL,
  dosage NVARCHAR(80) NOT NULL,
  frequency NVARCHAR(80) NOT NULL,
  duration NVARCHAR(80) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  instructions NVARCHAR(MAX) NULL,
  status NVARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Dispensed', 'Cancelled')),
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_prescriptions_record FOREIGN KEY (medical_record_id) REFERENCES dbo.medical_records(id) ON DELETE CASCADE,
  CONSTRAINT fk_prescriptions_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients(id) ON DELETE NO ACTION,
  CONSTRAINT fk_prescriptions_doctor FOREIGN KEY (doctor_id) REFERENCES dbo.doctors(id)
);
CREATE INDEX idx_prescriptions_status ON dbo.prescriptions(status);
GO

-- ------------------------------------------------------------
-- 12. Laboratory Tests
-- ------------------------------------------------------------
CREATE TABLE dbo.laboratory_tests (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  lab_code NVARCHAR(30) NOT NULL UNIQUE,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  test_name NVARCHAR(150) NOT NULL,
  category NVARCHAR(80) NOT NULL DEFAULT 'General',
  sample_type NVARCHAR(80) NULL,
  sample_collected_at DATETIME2 NULL,
  sample_collected_by INT NULL,
  result_value NVARCHAR(MAX) NULL,
  normal_range NVARCHAR(120) NULL,
  result_notes NVARCHAR(MAX) NULL,
  report_status NVARCHAR(25) NOT NULL DEFAULT 'Requested'
    CHECK (report_status IN ('Requested', 'Sample Collected', 'In Progress', 'Completed', 'Cancelled')),
  fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  priority NVARCHAR(15) NOT NULL DEFAULT 'Routine' CHECK (priority IN ('Routine', 'Urgent', 'STAT')),
  completed_at DATETIME2 NULL,
  verified_by INT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_lab_tests_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_lab_tests_doctor FOREIGN KEY (doctor_id) REFERENCES dbo.doctors(id),
  CONSTRAINT fk_lab_tests_collector FOREIGN KEY (sample_collected_by) REFERENCES dbo.users(id) ON DELETE NO ACTION,
  CONSTRAINT fk_lab_tests_verifier FOREIGN KEY (verified_by) REFERENCES dbo.users(id) ON DELETE NO ACTION
);
CREATE INDEX idx_lab_tests_status ON dbo.laboratory_tests(report_status);
CREATE INDEX idx_lab_tests_patient ON dbo.laboratory_tests(patient_id);
GO

-- ------------------------------------------------------------
-- 13. Pharmacy - Medicines
-- ------------------------------------------------------------
CREATE TABLE dbo.medicines (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  medicine_code NVARCHAR(30) NOT NULL UNIQUE,
  name NVARCHAR(150) NOT NULL,
  generic_name NVARCHAR(150) NULL,
  category NVARCHAR(80) NOT NULL,
  manufacturer NVARCHAR(120) NULL,
  batch_number NVARCHAR(60) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  stock_quantity INT NOT NULL DEFAULT 0,
  reorder_level INT NOT NULL DEFAULT 20,
  unit NVARCHAR(30) NOT NULL DEFAULT 'Tablet',
  expiry_date DATE NOT NULL,
  is_active BIT NOT NULL DEFAULT 1,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
CREATE INDEX idx_medicines_name ON dbo.medicines(name);
CREATE INDEX idx_medicines_expiry ON dbo.medicines(expiry_date);
CREATE INDEX idx_medicines_stock ON dbo.medicines(stock_quantity);
GO

-- ------------------------------------------------------------
-- 14. Pharmacy - Stock Movements
-- ------------------------------------------------------------
CREATE TABLE dbo.stock_movements (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  medicine_id INT NOT NULL,
  movement_type NVARCHAR(20) NOT NULL CHECK (movement_type IN ('IN', 'OUT', 'ADJUSTMENT', 'EXPIRED')),
  quantity INT NOT NULL,
  reference_note NVARCHAR(255) NULL,
  performed_by INT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_stock_medicine FOREIGN KEY (medicine_id) REFERENCES dbo.medicines(id) ON DELETE CASCADE,
  CONSTRAINT fk_stock_user FOREIGN KEY (performed_by) REFERENCES dbo.users(id) ON DELETE SET NULL
);
CREATE INDEX idx_stock_medicine ON dbo.stock_movements(medicine_id);
GO

-- ------------------------------------------------------------
-- 15. Pharmacy - Prescription Dispensing
-- ------------------------------------------------------------
CREATE TABLE dbo.pharmacy_dispensing (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  prescription_id INT NULL,
  patient_id INT NOT NULL,
  medicine_id INT NOT NULL,
  quantity_dispensed INT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  dispensed_by INT NULL,
  dispensed_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_dispense_prescription FOREIGN KEY (prescription_id) REFERENCES dbo.prescriptions(id) ON DELETE SET NULL,
  CONSTRAINT fk_dispense_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients(id) ON DELETE NO ACTION,
  CONSTRAINT fk_dispense_medicine FOREIGN KEY (medicine_id) REFERENCES dbo.medicines(id),
  CONSTRAINT fk_dispense_user FOREIGN KEY (dispensed_by) REFERENCES dbo.users(id) ON DELETE SET NULL
);
GO

-- ------------------------------------------------------------
-- 16. Billing - Invoices
-- ------------------------------------------------------------
CREATE TABLE dbo.bills (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  invoice_number NVARCHAR(40) NOT NULL UNIQUE,
  patient_id INT NOT NULL,
  appointment_id INT NULL,
  admission_id INT NULL,
  subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  tax_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  discount_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  paid_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  payment_status NVARCHAR(20) NOT NULL DEFAULT 'Unpaid' CHECK (payment_status IN ('Unpaid', 'Partial', 'Paid', 'Refunded')),
  notes NVARCHAR(MAX) NULL,
  bill_date DATE NOT NULL,
  due_date DATE NULL,
  created_by INT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_bills_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_bills_appointment FOREIGN KEY (appointment_id) REFERENCES dbo.appointments(id) ON DELETE NO ACTION,
  CONSTRAINT fk_bills_admission FOREIGN KEY (admission_id) REFERENCES dbo.admissions(id) ON DELETE NO ACTION,
  CONSTRAINT fk_bills_creator FOREIGN KEY (created_by) REFERENCES dbo.users(id) ON DELETE SET NULL
);
CREATE INDEX idx_bills_patient ON dbo.bills(patient_id);
CREATE INDEX idx_bills_status ON dbo.bills(payment_status);
CREATE INDEX idx_bills_date ON dbo.bills(bill_date);
GO

-- ------------------------------------------------------------
-- 17. Billing - Invoice Items
-- ------------------------------------------------------------
CREATE TABLE dbo.bill_items (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  bill_id INT NOT NULL,
  item_type NVARCHAR(25) NOT NULL CHECK (item_type IN ('Consultation', 'Laboratory', 'Pharmacy', 'Admission', 'Procedure', 'Other')),
  description NVARCHAR(255) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  line_total DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  CONSTRAINT fk_bill_items_bill FOREIGN KEY (bill_id) REFERENCES dbo.bills(id) ON DELETE CASCADE
);
CREATE INDEX idx_bill_items_bill ON dbo.bill_items(bill_id);
GO

-- ------------------------------------------------------------
-- 18. Billing - Payments
-- ------------------------------------------------------------
CREATE TABLE dbo.payments (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  receipt_number NVARCHAR(40) NOT NULL UNIQUE,
  bill_id INT NOT NULL,
  patient_id INT NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  payment_method NVARCHAR(25) NOT NULL DEFAULT 'Cash'
    CHECK (payment_method IN ('Cash', 'Card', 'Bank Transfer', 'Insurance', 'Online')),
  reference_number NVARCHAR(100) NULL,
  payment_date DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  received_by INT NULL,
  notes NVARCHAR(MAX) NULL,
  CONSTRAINT fk_payments_bill FOREIGN KEY (bill_id) REFERENCES dbo.bills(id) ON DELETE CASCADE,
  CONSTRAINT fk_payments_patient FOREIGN KEY (patient_id) REFERENCES dbo.patients(id) ON DELETE NO ACTION,
  CONSTRAINT fk_payments_user FOREIGN KEY (received_by) REFERENCES dbo.users(id) ON DELETE SET NULL
);
CREATE INDEX idx_payments_date ON dbo.payments(payment_date);
CREATE INDEX idx_payments_bill ON dbo.payments(bill_id);
GO

-- ------------------------------------------------------------
-- 19. Staff / Employees
-- ------------------------------------------------------------
CREATE TABLE dbo.employees (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  employee_code NVARCHAR(30) NOT NULL UNIQUE,
  user_id INT NULL,
  first_name NVARCHAR(80) NOT NULL,
  last_name NVARCHAR(80) NOT NULL,
  role_title NVARCHAR(80) NOT NULL,
  department_id INT NULL,
  phone NVARCHAR(30) NOT NULL,
  email NVARCHAR(120) NOT NULL UNIQUE,
  hire_date DATE NOT NULL,
  salary DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  shift NVARCHAR(20) NOT NULL DEFAULT 'Morning' CHECK (shift IN ('Morning', 'Evening', 'Night', 'Rotating')),
  status NVARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'On Leave', 'Inactive')),
  address NVARCHAR(MAX) NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  updated_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_employees_user FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE SET NULL,
  CONSTRAINT fk_employees_department FOREIGN KEY (department_id) REFERENCES dbo.departments(id) ON DELETE SET NULL
);
CREATE UNIQUE INDEX uq_employees_user_id ON dbo.employees(user_id) WHERE user_id IS NOT NULL;
CREATE INDEX idx_employees_dept ON dbo.employees(department_id);
CREATE INDEX idx_employees_status ON dbo.employees(status);
GO

-- ------------------------------------------------------------
-- 20. Staff Attendance
-- ------------------------------------------------------------
CREATE TABLE dbo.attendance (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  employee_id INT NOT NULL,
  attendance_date DATE NOT NULL,
  check_in TIME NULL,
  check_out TIME NULL,
  status NVARCHAR(20) NOT NULL DEFAULT 'Present'
    CHECK (status IN ('Present', 'Absent', 'Late', 'Half Day', 'On Leave')),
  notes NVARCHAR(255) NULL,
  recorded_by INT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_attendance_employee FOREIGN KEY (employee_id) REFERENCES dbo.employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_attendance_user FOREIGN KEY (recorded_by) REFERENCES dbo.users(id) ON DELETE SET NULL,
  CONSTRAINT uq_employee_attendance_date UNIQUE (employee_id, attendance_date)
);
GO

-- ------------------------------------------------------------
-- 21. Staff Leave Records
-- ------------------------------------------------------------
CREATE TABLE dbo.leave_records (
  id INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  employee_id INT NOT NULL,
  leave_type NVARCHAR(20) NOT NULL
    CHECK (leave_type IN ('Annual', 'Sick', 'Casual', 'Maternity', 'Emergency', 'Unpaid')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason NVARCHAR(MAX) NOT NULL,
  status NVARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  approved_by INT NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_leave_employee FOREIGN KEY (employee_id) REFERENCES dbo.employees(id) ON DELETE CASCADE,
  CONSTRAINT fk_leave_approver FOREIGN KEY (approved_by) REFERENCES dbo.users(id) ON DELETE SET NULL
);
CREATE INDEX idx_leave_status ON dbo.leave_records(status);
GO

-- ------------------------------------------------------------
-- 22. Audit Logs (Security NFR)
-- ------------------------------------------------------------
CREATE TABLE dbo.audit_logs (
  id BIGINT IDENTITY(1,1) NOT NULL PRIMARY KEY,
  user_id INT NULL,
  action NVARCHAR(100) NOT NULL,
  entity_type NVARCHAR(60) NOT NULL,
  entity_id NVARCHAR(60) NULL,
  details NVARCHAR(MAX) NULL CHECK (details IS NULL OR ISJSON(details) = 1),
  ip_address NVARCHAR(60) NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES dbo.users(id) ON DELETE SET NULL
);
CREATE INDEX idx_audit_entity ON dbo.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON dbo.audit_logs(created_at);
GO
