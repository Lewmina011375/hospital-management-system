-- ============================================================
-- Hospital Management System (HMS) - SQL Server Seed Data
-- Localized for Sri Lanka (Names, Cities, +94 Phones, LKR / Rs.)
-- Run in SSMS after executing schema.sql
-- Default password for all demo accounts: Password@123
-- ============================================================

-- Azure SQL version: run directly inside your target Azure SQL database

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- Roles
SET IDENTITY_INSERT dbo.roles ON;
INSERT INTO dbo.roles (id, name, description) VALUES
  (1, N'Administrator', N'Full system administration and audit access'),
  (2, N'Doctor', N'Clinical consultations, EMR, prescriptions, and lab requests'),
  (3, N'Nurse', N'Patient care, vitals, admissions, and appointment check-ins'),
  (4, N'Receptionist', N'Patient registration, appointment booking, and front-desk billing'),
  (5, N'Laboratory Staff', N'Sample collection, test processing, and lab report entry'),
  (6, N'Pharmacist', N'Medicine inventory, prescription dispensing, and expiry monitoring'),
  (7, N'Accountant', N'Invoices, payments, revenue reports, and financial reconciliation');
SET IDENTITY_INSERT dbo.roles OFF;
GO

-- Departments
SET IDENTITY_INSERT dbo.departments ON;
INSERT INTO dbo.departments (id, name, code, description, phone) VALUES
  (1, N'General Medicine', N'GEN', N'Primary and internal medicine consultations', N'+94-11-269-1101'),
  (2, N'Cardiology', N'CARD', N'Heart and vascular diagnostics and care', N'+94-11-269-1102'),
  (3, N'Pediatrics', N'PED', N'Infant, child, and adolescent healthcare', N'+94-11-269-1103'),
  (4, N'Orthopedics', N'ORTHO', N'Musculoskeletal injuries and rehabilitation', N'+94-11-269-1104'),
  (5, N'Pathology & Lab', N'LAB', N'Diagnostic laboratory and clinical pathology', N'+94-11-269-1105'),
  (6, N'Pharmacy', N'PHARM', N'Medication management and dispensing services', N'+94-11-269-1106'),
  (7, N'Administration', N'ADMIN', N'Hospital administration, finance, and front desk', N'+94-11-269-1107');
SET IDENTITY_INSERT dbo.departments OFF;
GO

-- Users (Password@123)
SET IDENTITY_INSERT dbo.users ON;
INSERT INTO dbo.users (id, username, email, password_hash, full_name, phone, role_id, department_id) VALUES
  (1, N'admin', N'admin@hms.local', N'$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i', N'Dilani Rajapaksa', N'+94-77-100-1001', 1, 7),
  (2, N'dr.perera', N'nimal.perera@hms.local', N'$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i', N'Dr. Nimal Perera', N'+94-77-210-1002', 2, 2),
  (3, N'dr.fernando', N'ishara.fernando@hms.local', N'$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i', N'Dr. Ishara Fernando', N'+94-71-320-1003', 2, 3),
  (4, N'dr.silva', N'ruwan.silva@hms.local', N'$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i', N'Dr. Ruwan Silva', N'+94-76-430-1004', 2, 1),
  (5, N'nurse.chamari', N'chamari.senanayake@hms.local', N'$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i', N'Chamari Senanayake', N'+94-77-540-1005', 3, 1),
  (6, N'reception', N'tharushi.gunawardena@hms.local', N'$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i', N'Tharushi Gunawardena', N'+94-71-650-1006', 4, 7),
  (7, N'labtech', N'nuwan.dissanayake@hms.local', N'$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i', N'Nuwan Dissanayake', N'+94-77-760-1007', 5, 5),
  (8, N'pharmacist', N'sewwandi.karunaratne@hms.local', N'$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i', N'Sewwandi Karunaratne', N'+94-76-870-1008', 6, 6),
  (9, N'accountant', N'chathura.wijesinghe@hms.local', N'$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i', N'Chathura Wijesinghe', N'+94-77-980-1009', 7, 7);
SET IDENTITY_INSERT dbo.users OFF;
GO

-- Doctors (Fees in LKR / Rs.)
SET IDENTITY_INSERT dbo.doctors ON;
INSERT INTO dbo.doctors (id, doctor_code, user_id, first_name, last_name, specialization, qualification, license_number, department_id, phone, email, consultation_fee, years_experience, status) VALUES
  (1, N'DOC-1001', 2, N'Nimal', N'Perera', N'Cardiologist', N'MBBS (Colombo), MD, MRCP', N'SLMC-CARD-2041', 2, N'+94-77-210-1002', N'nimal.perera@hms.local', 4500.00, 12, N'Active'),
  (2, N'DOC-1002', 3, N'Ishara', N'Fernando', N'Pediatrician', N'MBBS (Peradeniya), DCH, MD', N'SLMC-PED-3188', 3, N'+94-71-320-1003', N'ishara.fernando@hms.local', 3500.00, 9, N'Active'),
  (3, N'DOC-1003', 4, N'Ruwan', N'Silva', N'Internal Medicine', N'MBBS (Kelaniya), MD', N'SLMC-GEN-4490', 1, N'+94-76-430-1004', N'ruwan.silva@hms.local', 3000.00, 7, N'Active'),
  (4, N'DOC-1004', NULL, N'Malini', N'Jayawardena', N'Orthopedic Surgeon', N'MBBS, MS (Ortho), FRCS', N'SLMC-ORTHO-5521', 4, N'+94-77-550-1010', N'malini.jayawardena@hms.local', 5000.00, 14, N'Active');
SET IDENTITY_INSERT dbo.doctors OFF;
GO

-- Doctor Schedules
INSERT INTO dbo.doctor_schedules (doctor_id, day_of_week, start_time, end_time, max_patients, room_number) VALUES
  (1, N'Monday', '09:00:00', '13:00:00', 16, N'C-201'),
  (1, N'Wednesday', '09:00:00', '13:00:00', 16, N'C-201'),
  (1, N'Friday', '14:00:00', '17:00:00', 12, N'C-201'),
  (2, N'Tuesday', '09:00:00', '14:00:00', 20, N'P-104'),
  (2, N'Thursday', '09:00:00', '14:00:00', 20, N'P-104'),
  (3, N'Monday', '10:00:00', '16:00:00', 24, N'G-101'),
  (3, N'Tuesday', '10:00:00', '16:00:00', 24, N'G-101'),
  (3, N'Thursday', '10:00:00', '16:00:00', 24, N'G-101'),
  (4, N'Wednesday', '10:00:00', '15:00:00', 15, N'O-302'),
  (4, N'Friday', '09:00:00', '13:00:00', 12, N'O-302');
GO

-- Patients
SET IDENTITY_INSERT dbo.patients ON;
INSERT INTO dbo.patients (id, patient_code, first_name, last_name, date_of_birth, gender, blood_group, phone, email, address, city, emergency_contact_name, emergency_contact_phone, allergies, chronic_conditions, patient_type, registered_by) VALUES
  (1, N'PAT-2026-001', N'Kasun', N'Bandara', '1988-04-14', N'Male', N'O+', N'+94-77-301-2001', N'kasun.bandara@mail.lk', N'42 Galle Road, Bambalapitiya', N'Colombo 04', N'Nadeesha Bandara', N'+94-77-301-2101', N'Penicillin', N'Hypertension', N'Outpatient', 6),
  (2, N'PAT-2026-002', N'Amaya', N'Jayasuriya', '1994-09-22', N'Female', N'A+', N'+94-71-402-2002', N'amaya.j@mail.lk', N'18 Peradeniya Road', N'Kandy', N'Saman Jayasuriya', N'+94-71-402-2102', N'None', N'Asthma', N'Inpatient', 6),
  (3, N'PAT-2026-003', N'Kavin', N'Samarasinghe', '2018-02-11', N'Male', N'B+', N'+94-76-503-2003', N'samarasinghe.home@mail.lk', N'77 Wakwella Road', N'Galle', N'Dinesh Samarasinghe', N'+94-76-503-2103', N'Peanuts', N'None', N'Outpatient', 6),
  (4, N'PAT-2026-004', N'Sanduni', N'Wickramasinghe', '1975-11-30', N'Female', N'AB-', N'+94-77-604-2004', N'sanduni.w@mail.lk', N'310 Main Street', N'Negombo', N'Mahesh Wickramasinghe', N'+94-77-604-2104', N'Sulfa drugs', N'Type 2 Diabetes', N'Inpatient', 6),
  (5, N'PAT-2026-005', N'Ravindu', N'Herath', '1965-07-08', N'Male', N'O-', N'+94-70-705-2005', N'ravindu.herath@mail.lk', N'55 Kandy Road', N'Gampaha', N'Anoma Herath', N'+94-70-705-2105', N'None', N'Osteoarthritis', N'Outpatient', 6);
SET IDENTITY_INSERT dbo.patients OFF;
GO

-- Patient Documents
INSERT INTO dbo.patient_documents (patient_id, title, document_type, file_name, file_url, notes, uploaded_by) VALUES
  (1, N'Baseline ECG Scan', N'Imaging', N'kasun_bandara_ecg_2026.pdf', N'/uploads/documents/kasun_bandara_ecg_2026.pdf', N'Routine cardiac screening', 2),
  (2, N'Insurance Authorization Form', N'Insurance', N'amaya_jayasuriya_insurance.pdf', N'/uploads/documents/amaya_jayasuriya_insurance.pdf', N'Approved inpatient coverage', 6);
GO

-- Appointments
SET IDENTITY_INSERT dbo.appointments ON;
INSERT INTO dbo.appointments (id, appointment_code, patient_id, doctor_id, department_id, appointment_date, appointment_time, status, reason, notes, created_by) VALUES
  (1, N'APT-2026-001', 1, 1, 2, CAST(GETDATE() AS DATE), '09:30:00', N'Checked In', N'Blood pressure follow-up', N'Bring home BP log', 6),
  (2, N'APT-2026-002', 3, 2, 3, CAST(GETDATE() AS DATE), '11:00:00', N'Scheduled', N'Annual pediatric checkup', N'Growth chart review', 6),
  (3, N'APT-2026-003', 5, 4, 4, CAST(GETDATE() AS DATE), '14:30:00', N'Scheduled', N'Right knee stiffness', N'Post-physiotherapy evaluation', 6),
  (4, N'APT-2026-004', 2, 3, 1, DATEADD(DAY, -2, CAST(GETDATE() AS DATE)), '10:15:00', N'Completed', N'Persistent cough and fever', N'Admitted for observation', 6),
  (5, N'APT-2026-005', 4, 1, 2, DATEADD(DAY, 2, CAST(GETDATE() AS DATE)), '10:00:00', N'Scheduled', N'Cardiac risk assessment', N'Fasting lipid panel required', 6);
SET IDENTITY_INSERT dbo.appointments OFF;
GO

-- Admissions (Daily ward charges in LKR / Rs.)
SET IDENTITY_INSERT dbo.admissions ON;
INSERT INTO dbo.admissions (id, admission_code, patient_id, doctor_id, department_id, ward_name, bed_number, admission_date, discharge_date, daily_charge, reason, status) VALUES
  (1, N'ADM-2026-001', 2, 3, 1, N'General Ward A', N'A-12', DATEADD(DAY, -2, SYSDATETIME()), NULL, 8500.00, N'Acute bronchitis with mild hypoxia', N'Admitted'),
  (2, N'ADM-2026-002', 4, 1, 2, N'Cardiac Care Unit', N'CCU-04', DATEADD(DAY, -1, SYSDATETIME()), NULL, 15000.00, N'Uncontrolled blood pressure monitoring', N'Admitted');
SET IDENTITY_INSERT dbo.admissions OFF;
GO

-- Medical Records
SET IDENTITY_INSERT dbo.medical_records ON;
INSERT INTO dbo.medical_records (id, record_code, patient_id, doctor_id, appointment_id, visit_date, chief_complaint, diagnosis, treatment_plan, vitals_bp, vitals_temp, vitals_pulse, vitals_weight, report_summary, follow_up_date) VALUES
  (1, N'EMR-2026-001', 1, 1, 1, DATEADD(DAY, -30, SYSDATETIME()), N'Mild chest tightness on exertion', N'Essential hypertension (Stage 1)', N'Low-sodium diet, daily brisk walking, continue Amlodipine 5mg', N'142/88', N'36.7 C', N'78 bpm', N'76 kg', N'Stable baseline ECG with no acute ischemic changes.', DATEADD(DAY, 30, CAST(GETDATE() AS DATE))),
  (2, N'EMR-2026-002', 2, 3, 4, DATEADD(DAY, -2, SYSDATETIME()), N'Persistent cough and fever', N'Acute bacterial bronchitis', N'Oral antibiotics, bronchodilator nebulization, IV hydration', N'118/76', N'38.4 C', N'96 bpm', N'56 kg', N'Monitor oxygen saturation every 4 hours.', DATEADD(DAY, 7, CAST(GETDATE() AS DATE)));
SET IDENTITY_INSERT dbo.medical_records OFF;
GO

-- Prescriptions
INSERT INTO dbo.prescriptions (medical_record_id, patient_id, doctor_id, medicine_name, dosage, frequency, duration, quantity, instructions, status) VALUES
  (1, 1, 1, N'Amlodipine 5mg', N'5 mg', N'Once daily', N'30 days', 30, N'Take in the morning with water', N'Dispensed'),
  (2, 2, 3, N'Amoxicillin 500mg', N'500 mg', N'Three times daily', N'7 days', 21, N'Complete full antibiotic course', N'Pending'),
  (2, 2, 3, N'Salbutamol Inhaler', N'100 mcg', N'As needed', N'30 days', 1, N'Use 2 puffs for shortness of breath', N'Pending');
GO

-- Laboratory Tests (Fees in LKR / Rs.)
INSERT INTO dbo.laboratory_tests (lab_code, patient_id, doctor_id, test_name, category, sample_type, sample_collected_at, sample_collected_by, result_value, normal_range, result_notes, report_status, fee, priority, completed_at, verified_by) VALUES
  (N'LAB-2026-001', 1, 1, N'Lipid Profile', N'Biochemistry', N'Blood', DATEADD(DAY, -3, SYSDATETIME()), 7, N'Total Cholesterol: 186 mg/dL, LDL: 108 mg/dL, HDL: 52 mg/dL', N'Total < 200 mg/dL', N'Within acceptable range', N'Completed', 2200.00, N'Routine', DATEADD(DAY, -2, SYSDATETIME()), 7),
  (N'LAB-2026-002', 2, 3, N'Complete Blood Count (CBC)', N'Hematology', N'Blood', DATEADD(DAY, -1, SYSDATETIME()), 7, NULL, N'WBC: 4.5-11.0 x10^9/L', NULL, N'In Progress', 1400.00, N'Urgent', NULL, NULL),
  (N'LAB-2026-003', 4, 1, N'HbA1c', N'Endocrinology', N'Blood', NULL, NULL, NULL, N'4.0% - 5.6%', NULL, N'Requested', 1800.00, N'Routine', NULL, NULL),
  (N'LAB-2026-004', 2, 3, N'Sputum Culture', N'Microbiology', N'Sputum', DATEADD(DAY, -1, SYSDATETIME()), 7, NULL, N'No pathogenic growth', NULL, N'Sample Collected', 2800.00, N'Urgent', NULL, NULL);
GO

-- Medicines (Unit prices in LKR / Rs.; includes low-stock and expiring-soon alerts)
SET IDENTITY_INSERT dbo.medicines ON;
INSERT INTO dbo.medicines (id, medicine_code, name, generic_name, category, manufacturer, batch_number, unit_price, stock_quantity, reorder_level, unit, expiry_date) VALUES
  (1, N'MED-001', N'Amlodipine 5mg', N'Amlodipine Besylate', N'Cardiovascular', N'SPMC Lanka', N'BATCH-A201', 25.00, 240, 50, N'Tablet', DATEADD(DAY, 320, CAST(GETDATE() AS DATE))),
  (2, N'MED-002', N'Amoxicillin 500mg', N'Amoxicillin', N'Antibiotic', N'Astron Limited', N'BATCH-B114', 45.00, 18, 40, N'Capsule', DATEADD(DAY, 180, CAST(GETDATE() AS DATE))),
  (3, N'MED-003', N'Paracetamol 500mg', N'Acetaminophen', N'Analgesic', N'Lanka Pharma', N'BATCH-P909', 12.00, 520, 100, N'Tablet', DATEADD(DAY, 400, CAST(GETDATE() AS DATE))),
  (4, N'MED-004', N'Salbutamol Inhaler', N'Albuterol', N'Respiratory', N'GSK Sri Lanka', N'BATCH-S442', 1450.00, 12, 20, N'Inhaler', DATEADD(DAY, 22, CAST(GETDATE() AS DATE))),
  (5, N'MED-005', N'Metformin 500mg', N'Metformin HCl', N'Endocrinology', N'SPMC Lanka', N'BATCH-M771', 18.00, 195, 50, N'Tablet', DATEADD(DAY, 260, CAST(GETDATE() AS DATE))),
  (6, N'MED-006', N'Ceftriaxone 1g IV', N'Ceftriaxone Sodium', N'Antibiotic', N'Gamma Interpharm', N'BATCH-C305', 1850.00, 8, 15, N'Vial', DATEADD(DAY, 14, CAST(GETDATE() AS DATE)));
SET IDENTITY_INSERT dbo.medicines OFF;
GO

-- Stock Movements
INSERT INTO dbo.stock_movements (medicine_id, movement_type, quantity, reference_note, performed_by) VALUES
  (1, N'IN', 300, N'Quarterly procurement PO-8821', 8),
  (1, N'OUT', 60, N'Dispensed outpatient prescriptions', 8),
  (2, N'IN', 100, N'Monthly antibiotic stock refill', 8),
  (2, N'OUT', 82, N'Inpatient ward usage', 8);
GO

-- Bills (LKR / Rs.)
SET IDENTITY_INSERT dbo.bills ON;
INSERT INTO dbo.bills (id, invoice_number, patient_id, appointment_id, admission_id, subtotal, tax_amount, discount_amount, total_amount, paid_amount, payment_status, notes, bill_date, due_date, created_by) VALUES
  (1, N'INV-2026-0001', 1, 1, NULL, 7450.00, 372.50, 0.00, 7822.50, 7822.50, N'Paid', N'Cardiology consultation, lipid profile & meds', DATEADD(DAY, -2, CAST(GETDATE() AS DATE)), CAST(GETDATE() AS DATE), 9),
  (2, N'INV-2026-0002', 2, 4, 1, 22800.00, 1140.00, 500.00, 23440.00, 10000.00, N'Partial', N'Initial deposit received for inpatient stay', DATEADD(DAY, -1, CAST(GETDATE() AS DATE)), DATEADD(DAY, 7, CAST(GETDATE() AS DATE)), 9),
  (3, N'INV-2026-0003', 4, NULL, 2, 16800.00, 840.00, 0.00, 17640.00, 0.00, N'Unpaid', N'CCU admission and HbA1c request', CAST(GETDATE() AS DATE), DATEADD(DAY, 7, CAST(GETDATE() AS DATE)), 9);
SET IDENTITY_INSERT dbo.bills OFF;
GO

-- Bill Items (LKR / Rs.)
INSERT INTO dbo.bill_items (bill_id, item_type, description, quantity, unit_price, line_total) VALUES
  (1, N'Consultation', N'Cardiology Consultation - Dr. Nimal Perera', 1, 4500.00, 4500.00),
  (1, N'Laboratory', N'Lipid Profile Test', 1, 2200.00, 2200.00),
  (1, N'Pharmacy', N'Amlodipine 5mg (30 tablets)', 30, 25.00, 750.00),
  (2, N'Consultation', N'Internal Medicine Consultation - Dr. Ruwan Silva', 1, 3000.00, 3000.00),
  (2, N'Admission', N'General Ward A (2 days)', 2, 8500.00, 17000.00),
  (2, N'Laboratory', N'Sputum Culture Test', 1, 2800.00, 2800.00),
  (3, N'Admission', N'Cardiac Care Unit (1 day)', 1, 15000.00, 15000.00),
  (3, N'Laboratory', N'HbA1c Test', 1, 1800.00, 1800.00);
GO

-- Payments (LKR / Rs.)
INSERT INTO dbo.payments (receipt_number, bill_id, patient_id, amount, payment_method, reference_number, payment_date, received_by, notes) VALUES
  (N'RCP-2026-0001', 1, 1, 7822.50, N'Card', N'TXN-CARD-90211', DATEADD(DAY, -2, SYSDATETIME()), 9, N'Paid in full at billing desk'),
  (N'RCP-2026-0002', 2, 2, 10000.00, N'Bank Transfer', N'TXN-BOC-44019', DATEADD(DAY, -1, SYSDATETIME()), 9, N'Inpatient admission deposit');
GO

-- Employees (Salaries in LKR / Rs.)
SET IDENTITY_INSERT dbo.employees ON;
INSERT INTO dbo.employees (id, employee_code, user_id, first_name, last_name, role_title, department_id, phone, email, hire_date, salary, shift, status, address) VALUES
  (1, N'EMP-1001', 5, N'Chamari', N'Senanayake', N'Senior Nurse', 1, N'+94-77-540-1005', N'chamari.senanayake@hms.local', '2022-03-15', 145000.00, N'Morning', N'Active', N'12 Borella Road, Colombo 08'),
  (2, N'EMP-1002', 6, N'Tharushi', N'Gunawardena', N'Head Receptionist', 7, N'+94-71-650-1006', N'tharushi.gunawardena@hms.local', '2021-08-01', 85000.00, N'Morning', N'Active', N'84 High Level Road, Maharagama'),
  (3, N'EMP-1003', 7, N'Nuwan', N'Dissanayake', N'Lead Lab Technologist', 5, N'+94-77-760-1007', N'nuwan.dissanayake@hms.local', '2020-11-12', 160000.00, N'Rotating', N'Active', N'39 Baseline Road, Colombo 09'),
  (4, N'EMP-1004', 8, N'Sewwandi', N'Karunaratne', N'Chief Pharmacist', 6, N'+94-76-870-1008', N'sewwandi.karunaratne@hms.local', '2019-06-20', 175000.00, N'Morning', N'Active', N'205 Negombo Road, Wattala'),
  (5, N'EMP-1005', 9, N'Chathura', N'Wijesinghe', N'Senior Accountant', 7, N'+94-77-980-1009', N'chathura.wijesinghe@hms.local', '2021-02-10', 155000.00, N'Morning', N'Active', N'63 Havelock Road, Colombo 05');
SET IDENTITY_INSERT dbo.employees OFF;
GO

-- Attendance
INSERT INTO dbo.attendance (employee_id, attendance_date, check_in, check_out, status, notes, recorded_by) VALUES
  (1, CAST(GETDATE() AS DATE), '07:55:00', NULL, N'Present', N'Morning ward shift', 1),
  (2, CAST(GETDATE() AS DATE), '08:02:00', NULL, N'Present', N'Front desk opened on time', 1),
  (3, CAST(GETDATE() AS DATE), '08:15:00', NULL, N'Late', N'Traffic delay notified', 1),
  (4, CAST(GETDATE() AS DATE), '08:00:00', NULL, N'Present', N'Pharmacy inventory audit', 1),
  (5, CAST(GETDATE() AS DATE), '08:30:00', NULL, N'Present', N'Billing reconciliation', 1);
GO

-- Leave Records
INSERT INTO dbo.leave_records (employee_id, leave_type, start_date, end_date, reason, status, approved_by) VALUES
  (1, N'Annual', DATEADD(DAY, 14, CAST(GETDATE() AS DATE)), DATEADD(DAY, 18, CAST(GETDATE() AS DATE)), N'Family trip to Nuwara Eliya', N'Approved', 1),
  (3, N'Sick', DATEADD(DAY, -5, CAST(GETDATE() AS DATE)), DATEADD(DAY, -4, CAST(GETDATE() AS DATE)), N'Seasonal fever recovery', N'Approved', 1),
  (2, N'Casual', DATEADD(DAY, 7, CAST(GETDATE() AS DATE)), DATEADD(DAY, 7, CAST(GETDATE() AS DATE)), N'Personal errand', N'Pending', NULL);
GO

-- Audit Logs
INSERT INTO dbo.audit_logs (user_id, action, entity_type, entity_id, details, ip_address) VALUES
  (1, N'SYSTEM_SEED', N'database', N'v1.0.0', N'{"note":"Initial Sri Lankan HMS demo dataset loaded (LKR)"}', N'127.0.0.1'),
  (6, N'CREATE_PATIENT', N'patients', N'1', N'{"patient_code":"PAT-2026-001"}', N'127.0.0.1'),
  (9, N'RECORD_PAYMENT', N'payments', N'1', N'{"receipt_number":"RCP-2026-0001","amount":7822.50,"currency":"LKR"}', N'127.0.0.1');
GO
