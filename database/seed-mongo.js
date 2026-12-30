/**
 * Hospital Management System (HMS) - MongoDB Seed Script
 * Localized for Sri Lanka (Names, Cities, +94 Phones, LKR / Rs.)
 *
 * Usage (from repo root):
 *   node database/seed-mongo.js
 *
 * Reads MONGODB_URI and MONGODB_DB_NAME from server/.env (or process.env).
 * Default password for all demo accounts: Password@123
 */

const path = require('path');
const dotenv = require(path.resolve(__dirname, '../server/node_modules/dotenv'));
dotenv.config({ path: path.resolve(__dirname, '../server/.env'), quiet: true });

const {
  getDb,
  ensureIndexes,
  todayISO,
  addDaysISO,
  closeConnection,
} = require('../server/src/config/database');

const DEMO_PASSWORD_HASH = '$2b$10$S4bcL0komiOu/VHsIrHv1.Zx12P7UablBc7.ENgWGkiEuTkBSW34i';

function daysAgoDate(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function seed() {
  const db = await getDb();
  const now = new Date();

  const collectionsToClear = [
    'roles',
    'departments',
    'users',
    'patients',
    'patient_documents',
    'doctors',
    'doctor_schedules',
    'appointments',
    'admissions',
    'medical_records',
    'prescriptions',
    'laboratory_tests',
    'medicines',
    'stock_movements',
    'pharmacy_dispensing',
    'bills',
    'bill_items',
    'payments',
    'employees',
    'attendance',
    'leave_records',
    'audit_logs',
    'counters',
  ];

  console.log('[Seed] Clearing existing collections...');
  for (const name of collectionsToClear) {
    await db.collection(name).deleteMany({});
  }

  console.log('[Seed] Ensuring indexes...');
  await ensureIndexes(db);

  // 1. Roles
  await db.collection('roles').insertMany([
    { id: 1, name: 'Administrator', description: 'Full system administration and audit access', created_at: now },
    { id: 2, name: 'Doctor', description: 'Clinical consultations, EMR, prescriptions, and lab requests', created_at: now },
    { id: 3, name: 'Nurse', description: 'Patient care, vitals, admissions, and appointment check-ins', created_at: now },
    { id: 4, name: 'Receptionist', description: 'Patient registration, appointment booking, and front-desk billing', created_at: now },
    { id: 5, name: 'Laboratory Staff', description: 'Sample collection, test processing, and lab report entry', created_at: now },
    { id: 6, name: 'Pharmacist', description: 'Medicine inventory, prescription dispensing, and expiry monitoring', created_at: now },
    { id: 7, name: 'Accountant', description: 'Invoices, payments, revenue reports, and financial reconciliation', created_at: now },
  ]);

  // 2. Departments
  await db.collection('departments').insertMany([
    { id: 1, name: 'General Medicine', code: 'GEN', description: 'Primary and internal medicine consultations', phone: '+94-11-269-1101', is_active: true, created_at: now, updated_at: now },
    { id: 2, name: 'Cardiology', code: 'CARD', description: 'Heart and vascular diagnostics and care', phone: '+94-11-269-1102', is_active: true, created_at: now, updated_at: now },
    { id: 3, name: 'Pediatrics', code: 'PED', description: 'Infant, child, and adolescent healthcare', phone: '+94-11-269-1103', is_active: true, created_at: now, updated_at: now },
    { id: 4, name: 'Orthopedics', code: 'ORTHO', description: 'Musculoskeletal injuries and rehabilitation', phone: '+94-11-269-1104', is_active: true, created_at: now, updated_at: now },
    { id: 5, name: 'Pathology & Lab', code: 'LAB', description: 'Diagnostic laboratory and clinical pathology', phone: '+94-11-269-1105', is_active: true, created_at: now, updated_at: now },
    { id: 6, name: 'Pharmacy', code: 'PHARM', description: 'Medication management and dispensing services', phone: '+94-11-269-1106', is_active: true, created_at: now, updated_at: now },
    { id: 7, name: 'Administration', code: 'ADMIN', description: 'Hospital administration, finance, and front desk', phone: '+94-11-269-1107', is_active: true, created_at: now, updated_at: now },
  ]);

  // 3. Users (Password@123)
  await db.collection('users').insertMany([
    { id: 1, username: 'admin', email: 'admin@hms.local', password_hash: DEMO_PASSWORD_HASH, full_name: 'Dilani Rajapaksa', phone: '+94-77-100-1001', role_id: 1, department_id: 7, is_active: true, last_login_at: null, reset_token: null, reset_token_expires_at: null, created_at: now, updated_at: now },
    { id: 2, username: 'dr.perera', email: 'nimal.perera@hms.local', password_hash: DEMO_PASSWORD_HASH, full_name: 'Dr. Nimal Perera', phone: '+94-77-210-1002', role_id: 2, department_id: 2, is_active: true, last_login_at: null, reset_token: null, reset_token_expires_at: null, created_at: now, updated_at: now },
    { id: 3, username: 'dr.fernando', email: 'ishara.fernando@hms.local', password_hash: DEMO_PASSWORD_HASH, full_name: 'Dr. Ishara Fernando', phone: '+94-71-320-1003', role_id: 2, department_id: 3, is_active: true, last_login_at: null, reset_token: null, reset_token_expires_at: null, created_at: now, updated_at: now },
    { id: 4, username: 'dr.silva', email: 'ruwan.silva@hms.local', password_hash: DEMO_PASSWORD_HASH, full_name: 'Dr. Ruwan Silva', phone: '+94-76-430-1004', role_id: 2, department_id: 1, is_active: true, last_login_at: null, reset_token: null, reset_token_expires_at: null, created_at: now, updated_at: now },
    { id: 5, username: 'nurse.chamari', email: 'chamari.senanayake@hms.local', password_hash: DEMO_PASSWORD_HASH, full_name: 'Chamari Senanayake', phone: '+94-77-540-1005', role_id: 3, department_id: 1, is_active: true, last_login_at: null, reset_token: null, reset_token_expires_at: null, created_at: now, updated_at: now },
    { id: 6, username: 'reception', email: 'tharushi.gunawardena@hms.local', password_hash: DEMO_PASSWORD_HASH, full_name: 'Tharushi Gunawardena', phone: '+94-71-650-1006', role_id: 4, department_id: 7, is_active: true, last_login_at: null, reset_token: null, reset_token_expires_at: null, created_at: now, updated_at: now },
    { id: 7, username: 'labtech', email: 'nuwan.dissanayake@hms.local', password_hash: DEMO_PASSWORD_HASH, full_name: 'Nuwan Dissanayake', phone: '+94-77-760-1007', role_id: 5, department_id: 5, is_active: true, last_login_at: null, reset_token: null, reset_token_expires_at: null, created_at: now, updated_at: now },
    { id: 8, username: 'pharmacist', email: 'sewwandi.karunaratne@hms.local', password_hash: DEMO_PASSWORD_HASH, full_name: 'Sewwandi Karunaratne', phone: '+94-76-870-1008', role_id: 6, department_id: 6, is_active: true, last_login_at: null, reset_token: null, reset_token_expires_at: null, created_at: now, updated_at: now },
    { id: 9, username: 'accountant', email: 'chathura.wijesinghe@hms.local', password_hash: DEMO_PASSWORD_HASH, full_name: 'Chathura Wijesinghe', phone: '+94-77-980-1009', role_id: 7, department_id: 7, is_active: true, last_login_at: null, reset_token: null, reset_token_expires_at: null, created_at: now, updated_at: now },
  ]);

  // 4. Doctors (LKR / Rs.)
  await db.collection('doctors').insertMany([
    { id: 1, doctor_code: 'DOC-1001', user_id: 2, first_name: 'Nimal', last_name: 'Perera', specialization: 'Cardiologist', qualification: 'MBBS (Colombo), MD, MRCP', license_number: 'SLMC-CARD-2041', department_id: 2, phone: '+94-77-210-1002', email: 'nimal.perera@hms.local', consultation_fee: 4500, years_experience: 12, status: 'Active', created_at: now, updated_at: now },
    { id: 2, doctor_code: 'DOC-1002', user_id: 3, first_name: 'Ishara', last_name: 'Fernando', specialization: 'Pediatrician', qualification: 'MBBS (Peradeniya), DCH, MD', license_number: 'SLMC-PED-3188', department_id: 3, phone: '+94-71-320-1003', email: 'ishara.fernando@hms.local', consultation_fee: 3500, years_experience: 9, status: 'Active', created_at: now, updated_at: now },
    { id: 3, doctor_code: 'DOC-1003', user_id: 4, first_name: 'Ruwan', last_name: 'Silva', specialization: 'Internal Medicine', qualification: 'MBBS (Kelaniya), MD', license_number: 'SLMC-GEN-4490', department_id: 1, phone: '+94-76-430-1004', email: 'ruwan.silva@hms.local', consultation_fee: 3000, years_experience: 7, status: 'Active', created_at: now, updated_at: now },
    { id: 4, doctor_code: 'DOC-1004', user_id: null, first_name: 'Malini', last_name: 'Jayawardena', specialization: 'Orthopedic Surgeon', qualification: 'MBBS, MS (Ortho), FRCS', license_number: 'SLMC-ORTHO-5521', department_id: 4, phone: '+94-77-550-1010', email: 'malini.jayawardena@hms.local', consultation_fee: 5000, years_experience: 14, status: 'Active', created_at: now, updated_at: now },
  ]);

  // 5. Doctor Schedules
  await db.collection('doctor_schedules').insertMany([
    { id: 1, doctor_id: 1, day_of_week: 'Monday', start_time: '09:00:00', end_time: '13:00:00', max_patients: 16, room_number: 'C-201', is_available: true },
    { id: 2, doctor_id: 1, day_of_week: 'Wednesday', start_time: '09:00:00', end_time: '13:00:00', max_patients: 16, room_number: 'C-201', is_available: true },
    { id: 3, doctor_id: 1, day_of_week: 'Friday', start_time: '14:00:00', end_time: '17:00:00', max_patients: 12, room_number: 'C-201', is_available: true },
    { id: 4, doctor_id: 2, day_of_week: 'Tuesday', start_time: '09:00:00', end_time: '14:00:00', max_patients: 20, room_number: 'P-104', is_available: true },
    { id: 5, doctor_id: 2, day_of_week: 'Thursday', start_time: '09:00:00', end_time: '14:00:00', max_patients: 20, room_number: 'P-104', is_available: true },
    { id: 6, doctor_id: 3, day_of_week: 'Monday', start_time: '10:00:00', end_time: '16:00:00', max_patients: 24, room_number: 'G-101', is_available: true },
    { id: 7, doctor_id: 3, day_of_week: 'Tuesday', start_time: '10:00:00', end_time: '16:00:00', max_patients: 24, room_number: 'G-101', is_available: true },
    { id: 8, doctor_id: 3, day_of_week: 'Thursday', start_time: '10:00:00', end_time: '16:00:00', max_patients: 24, room_number: 'G-101', is_available: true },
    { id: 9, doctor_id: 4, day_of_week: 'Wednesday', start_time: '10:00:00', end_time: '15:00:00', max_patients: 15, room_number: 'O-302', is_available: true },
    { id: 10, doctor_id: 4, day_of_week: 'Friday', start_time: '09:00:00', end_time: '13:00:00', max_patients: 12, room_number: 'O-302', is_available: true },
  ]);

  // 6. Patients
  await db.collection('patients').insertMany([
    { id: 1, patient_code: 'PAT-2026-001', first_name: 'Kasun', last_name: 'Bandara', date_of_birth: '1988-04-14', gender: 'Male', blood_group: 'O+', phone: '+94-77-301-2001', email: 'kasun.bandara@mail.lk', address: '42 Galle Road, Bambalapitiya', city: 'Colombo 04', emergency_contact_name: 'Nadeesha Bandara', emergency_contact_phone: '+94-77-301-2101', allergies: 'Penicillin', chronic_conditions: 'Hypertension', patient_type: 'Outpatient', registered_by: 6, is_active: true, created_at: now, updated_at: now },
    { id: 2, patient_code: 'PAT-2026-002', first_name: 'Amaya', last_name: 'Jayasuriya', date_of_birth: '1994-09-22', gender: 'Female', blood_group: 'A+', phone: '+94-71-402-2002', email: 'amaya.j@mail.lk', address: '18 Peradeniya Road', city: 'Kandy', emergency_contact_name: 'Saman Jayasuriya', emergency_contact_phone: '+94-71-402-2102', allergies: 'None', chronic_conditions: 'Asthma', patient_type: 'Inpatient', registered_by: 6, is_active: true, created_at: now, updated_at: now },
    { id: 3, patient_code: 'PAT-2026-003', first_name: 'Kavin', last_name: 'Samarasinghe', date_of_birth: '2018-02-11', gender: 'Male', blood_group: 'B+', phone: '+94-76-503-2003', email: 'samarasinghe.home@mail.lk', address: '77 Wakwella Road', city: 'Galle', emergency_contact_name: 'Dinesh Samarasinghe', emergency_contact_phone: '+94-76-503-2103', allergies: 'Peanuts', chronic_conditions: 'None', patient_type: 'Outpatient', registered_by: 6, is_active: true, created_at: now, updated_at: now },
    { id: 4, patient_code: 'PAT-2026-004', first_name: 'Sanduni', last_name: 'Wickramasinghe', date_of_birth: '1975-11-30', gender: 'Female', blood_group: 'AB-', phone: '+94-77-604-2004', email: 'sanduni.w@mail.lk', address: '310 Main Street', city: 'Negombo', emergency_contact_name: 'Mahesh Wickramasinghe', emergency_contact_phone: '+94-77-604-2104', allergies: 'Sulfa drugs', chronic_conditions: 'Type 2 Diabetes', patient_type: 'Inpatient', registered_by: 6, is_active: true, created_at: now, updated_at: now },
    { id: 5, patient_code: 'PAT-2026-005', first_name: 'Ravindu', last_name: 'Herath', date_of_birth: '1965-07-08', gender: 'Male', blood_group: 'O-', phone: '+94-70-705-2005', email: 'ravindu.herath@mail.lk', address: '55 Kandy Road', city: 'Gampaha', emergency_contact_name: 'Anoma Herath', emergency_contact_phone: '+94-70-705-2105', allergies: 'None', chronic_conditions: 'Osteoarthritis', patient_type: 'Outpatient', registered_by: 6, is_active: true, created_at: now, updated_at: now },
  ]);

  // 7. Patient Documents
  await db.collection('patient_documents').insertMany([
    { id: 1, patient_id: 1, title: 'Baseline ECG Scan', document_type: 'Imaging', file_name: 'kasun_bandara_ecg_2026.pdf', file_url: '/uploads/documents/kasun_bandara_ecg_2026.pdf', notes: 'Routine cardiac screening', uploaded_by: 2, created_at: now },
    { id: 2, patient_id: 2, title: 'Insurance Authorization Form', document_type: 'Insurance', file_name: 'amaya_jayasuriya_insurance.pdf', file_url: '/uploads/documents/amaya_jayasuriya_insurance.pdf', notes: 'Approved inpatient coverage', uploaded_by: 6, created_at: now },
  ]);

  // 8. Appointments
  await db.collection('appointments').insertMany([
    { id: 1, appointment_code: 'APT-2026-001', patient_id: 1, doctor_id: 1, department_id: 2, appointment_date: todayISO(), appointment_time: '09:30:00', status: 'Checked In', reason: 'Blood pressure follow-up', notes: 'Bring home BP log', created_by: 6, created_at: now, updated_at: now },
    { id: 2, appointment_code: 'APT-2026-002', patient_id: 3, doctor_id: 2, department_id: 3, appointment_date: todayISO(), appointment_time: '11:00:00', status: 'Scheduled', reason: 'Annual pediatric checkup', notes: 'Growth chart review', created_by: 6, created_at: now, updated_at: now },
    { id: 3, appointment_code: 'APT-2026-003', patient_id: 5, doctor_id: 4, department_id: 4, appointment_date: todayISO(), appointment_time: '14:30:00', status: 'Scheduled', reason: 'Right knee stiffness', notes: 'Post-physiotherapy evaluation', created_by: 6, created_at: now, updated_at: now },
    { id: 4, appointment_code: 'APT-2026-004', patient_id: 2, doctor_id: 3, department_id: 1, appointment_date: addDaysISO(-2), appointment_time: '10:15:00', status: 'Completed', reason: 'Persistent cough and fever', notes: 'Admitted for observation', created_by: 6, created_at: now, updated_at: now },
    { id: 5, appointment_code: 'APT-2026-005', patient_id: 4, doctor_id: 1, department_id: 2, appointment_date: addDaysISO(2), appointment_time: '10:00:00', status: 'Scheduled', reason: 'Cardiac risk assessment', notes: 'Fasting lipid panel required', created_by: 6, created_at: now, updated_at: now },
  ]);

  // 9. Admissions
  await db.collection('admissions').insertMany([
    { id: 1, admission_code: 'ADM-2026-001', patient_id: 2, doctor_id: 3, department_id: 1, ward_name: 'General Ward A', bed_number: 'A-12', admission_date: daysAgoDate(2), discharge_date: null, daily_charge: 8500, reason: 'Acute bronchitis with mild hypoxia', status: 'Admitted', created_at: now, updated_at: now },
    { id: 2, admission_code: 'ADM-2026-002', patient_id: 4, doctor_id: 1, department_id: 2, ward_name: 'Cardiac Care Unit', bed_number: 'CCU-04', admission_date: daysAgoDate(1), discharge_date: null, daily_charge: 15000, reason: 'Uncontrolled blood pressure monitoring', status: 'Admitted', created_at: now, updated_at: now },
  ]);

  // 10. Medical Records
  await db.collection('medical_records').insertMany([
    { id: 1, record_code: 'EMR-2026-001', patient_id: 1, doctor_id: 1, appointment_id: 1, visit_date: daysAgoDate(30), chief_complaint: 'Mild chest tightness on exertion', diagnosis: 'Essential hypertension (Stage 1)', treatment_plan: 'Low-sodium diet, daily brisk walking, continue Amlodipine 5mg', vitals_bp: '142/88', vitals_temp: '36.7 C', vitals_pulse: '78 bpm', vitals_weight: '76 kg', report_summary: 'Stable baseline ECG with no acute ischemic changes.', follow_up_date: addDaysISO(30), created_at: now, updated_at: now },
    { id: 2, record_code: 'EMR-2026-002', patient_id: 2, doctor_id: 3, appointment_id: 4, visit_date: daysAgoDate(2), chief_complaint: 'Persistent cough and fever', diagnosis: 'Acute bacterial bronchitis', treatment_plan: 'Oral antibiotics, bronchodilator nebulization, IV hydration', vitals_bp: '118/76', vitals_temp: '38.4 C', vitals_pulse: '96 bpm', vitals_weight: '56 kg', report_summary: 'Monitor oxygen saturation every 4 hours.', follow_up_date: addDaysISO(7), created_at: now, updated_at: now },
  ]);

  // 11. Prescriptions
  await db.collection('prescriptions').insertMany([
    { id: 1, medical_record_id: 1, patient_id: 1, doctor_id: 1, medicine_name: 'Amlodipine 5mg', dosage: '5 mg', frequency: 'Once daily', duration: '30 days', quantity: 30, instructions: 'Take in the morning with water', status: 'Dispensed', created_at: now },
    { id: 2, medical_record_id: 2, patient_id: 2, doctor_id: 3, medicine_name: 'Amoxicillin 500mg', dosage: '500 mg', frequency: 'Three times daily', duration: '7 days', quantity: 21, instructions: 'Complete full antibiotic course', status: 'Pending', created_at: now },
    { id: 3, medical_record_id: 2, patient_id: 2, doctor_id: 3, medicine_name: 'Salbutamol Inhaler', dosage: '100 mcg', frequency: 'As needed', duration: '30 days', quantity: 1, instructions: 'Use 2 puffs for shortness of breath', status: 'Pending', created_at: now },
  ]);

  // 12. Laboratory Tests
  await db.collection('laboratory_tests').insertMany([
    { id: 1, lab_code: 'LAB-2026-001', patient_id: 1, doctor_id: 1, test_name: 'Lipid Profile', category: 'Biochemistry', sample_type: 'Blood', sample_collected_at: daysAgoDate(3), sample_collected_by: 7, result_value: 'Total Cholesterol: 186 mg/dL, LDL: 108 mg/dL, HDL: 52 mg/dL', normal_range: 'Total < 200 mg/dL', result_notes: 'Within acceptable range', report_status: 'Completed', fee: 2200, priority: 'Routine', completed_at: daysAgoDate(2), verified_by: 7, created_at: now, updated_at: now },
    { id: 2, lab_code: 'LAB-2026-002', patient_id: 2, doctor_id: 3, test_name: 'Complete Blood Count (CBC)', category: 'Hematology', sample_type: 'Blood', sample_collected_at: daysAgoDate(1), sample_collected_by: 7, result_value: null, normal_range: 'WBC: 4.5-11.0 x10^9/L', result_notes: null, report_status: 'In Progress', fee: 1400, priority: 'Urgent', completed_at: null, verified_by: null, created_at: now, updated_at: now },
    { id: 3, lab_code: 'LAB-2026-003', patient_id: 4, doctor_id: 1, test_name: 'HbA1c', category: 'Endocrinology', sample_type: 'Blood', sample_collected_at: null, sample_collected_by: null, result_value: null, normal_range: '4.0% - 5.6%', result_notes: null, report_status: 'Requested', fee: 1800, priority: 'Routine', completed_at: null, verified_by: null, created_at: now, updated_at: now },
    { id: 4, lab_code: 'LAB-2026-004', patient_id: 2, doctor_id: 3, test_name: 'Sputum Culture', category: 'Microbiology', sample_type: 'Sputum', sample_collected_at: daysAgoDate(1), sample_collected_by: 7, result_value: null, normal_range: 'No pathogenic growth', result_notes: null, report_status: 'Sample Collected', fee: 2800, priority: 'Urgent', completed_at: null, verified_by: null, created_at: now, updated_at: now },
  ]);

  // 13. Medicines (LKR / Rs.; includes low-stock & expiring-soon alerts)
  await db.collection('medicines').insertMany([
    { id: 1, medicine_code: 'MED-001', name: 'Amlodipine 5mg', generic_name: 'Amlodipine Besylate', category: 'Cardiovascular', manufacturer: 'SPMC Lanka', batch_number: 'BATCH-A201', unit_price: 25, stock_quantity: 240, reorder_level: 50, unit: 'Tablet', expiry_date: addDaysISO(320), is_active: true, created_at: now, updated_at: now },
    { id: 2, medicine_code: 'MED-002', name: 'Amoxicillin 500mg', generic_name: 'Amoxicillin', category: 'Antibiotic', manufacturer: 'Astron Limited', batch_number: 'BATCH-B114', unit_price: 45, stock_quantity: 18, reorder_level: 40, unit: 'Capsule', expiry_date: addDaysISO(180), is_active: true, created_at: now, updated_at: now },
    { id: 3, medicine_code: 'MED-003', name: 'Paracetamol 500mg', generic_name: 'Acetaminophen', category: 'Analgesic', manufacturer: 'Lanka Pharma', batch_number: 'BATCH-P909', unit_price: 12, stock_quantity: 520, reorder_level: 100, unit: 'Tablet', expiry_date: addDaysISO(400), is_active: true, created_at: now, updated_at: now },
    { id: 4, medicine_code: 'MED-004', name: 'Salbutamol Inhaler', generic_name: 'Albuterol', category: 'Respiratory', manufacturer: 'GSK Sri Lanka', batch_number: 'BATCH-S442', unit_price: 1450, stock_quantity: 12, reorder_level: 20, unit: 'Inhaler', expiry_date: addDaysISO(22), is_active: true, created_at: now, updated_at: now },
    { id: 5, medicine_code: 'MED-005', name: 'Metformin 500mg', generic_name: 'Metformin HCl', category: 'Endocrinology', manufacturer: 'SPMC Lanka', batch_number: 'BATCH-M771', unit_price: 18, stock_quantity: 195, reorder_level: 50, unit: 'Tablet', expiry_date: addDaysISO(260), is_active: true, created_at: now, updated_at: now },
    { id: 6, medicine_code: 'MED-006', name: 'Ceftriaxone 1g IV', generic_name: 'Ceftriaxone Sodium', category: 'Antibiotic', manufacturer: 'Gamma Interpharm', batch_number: 'BATCH-C305', unit_price: 1850, stock_quantity: 8, reorder_level: 15, unit: 'Vial', expiry_date: addDaysISO(14), is_active: true, created_at: now, updated_at: now },
  ]);

  // 14. Stock Movements
  await db.collection('stock_movements').insertMany([
    { id: 1, medicine_id: 1, movement_type: 'IN', quantity: 300, reference_note: 'Quarterly procurement PO-8821', performed_by: 8, created_at: now },
    { id: 2, medicine_id: 1, movement_type: 'OUT', quantity: 60, reference_note: 'Dispensed outpatient prescriptions', performed_by: 8, created_at: now },
    { id: 3, medicine_id: 2, movement_type: 'IN', quantity: 100, reference_note: 'Monthly antibiotic stock refill', performed_by: 8, created_at: now },
    { id: 4, medicine_id: 2, movement_type: 'OUT', quantity: 82, reference_note: 'Inpatient ward usage', performed_by: 8, created_at: now },
  ]);

  // 15. Bills (LKR / Rs.)
  await db.collection('bills').insertMany([
    { id: 1, invoice_number: 'INV-2026-0001', patient_id: 1, appointment_id: 1, admission_id: null, subtotal: 7450, tax_amount: 372.5, discount_amount: 0, total_amount: 7822.5, paid_amount: 7822.5, payment_status: 'Paid', notes: 'Cardiology consultation, lipid profile & meds', bill_date: addDaysISO(-2), due_date: todayISO(), created_by: 9, created_at: now, updated_at: now },
    { id: 2, invoice_number: 'INV-2026-0002', patient_id: 2, appointment_id: 4, admission_id: 1, subtotal: 22800, tax_amount: 1140, discount_amount: 500, total_amount: 23440, paid_amount: 10000, payment_status: 'Partial', notes: 'Initial deposit received for inpatient stay', bill_date: addDaysISO(-1), due_date: addDaysISO(7), created_by: 9, created_at: now, updated_at: now },
    { id: 3, invoice_number: 'INV-2026-0003', patient_id: 4, appointment_id: null, admission_id: 2, subtotal: 16800, tax_amount: 840, discount_amount: 0, total_amount: 17640, paid_amount: 0, payment_status: 'Unpaid', notes: 'CCU admission and HbA1c request', bill_date: todayISO(), due_date: addDaysISO(7), created_by: 9, created_at: now, updated_at: now },
  ]);

  // 16. Bill Items
  await db.collection('bill_items').insertMany([
    { id: 1, bill_id: 1, item_type: 'Consultation', description: 'Cardiology Consultation - Dr. Nimal Perera', quantity: 1, unit_price: 4500, line_total: 4500 },
    { id: 2, bill_id: 1, item_type: 'Laboratory', description: 'Lipid Profile Test', quantity: 1, unit_price: 2200, line_total: 2200 },
    { id: 3, bill_id: 1, item_type: 'Pharmacy', description: 'Amlodipine 5mg (30 tablets)', quantity: 30, unit_price: 25, line_total: 750 },
    { id: 4, bill_id: 2, item_type: 'Consultation', description: 'Internal Medicine Consultation - Dr. Ruwan Silva', quantity: 1, unit_price: 3000, line_total: 3000 },
    { id: 5, bill_id: 2, item_type: 'Admission', description: 'General Ward A (2 days)', quantity: 2, unit_price: 8500, line_total: 17000 },
    { id: 6, bill_id: 2, item_type: 'Laboratory', description: 'Sputum Culture Test', quantity: 1, unit_price: 2800, line_total: 2800 },
    { id: 7, bill_id: 3, item_type: 'Admission', description: 'Cardiac Care Unit (1 day)', quantity: 1, unit_price: 15000, line_total: 15000 },
    { id: 8, bill_id: 3, item_type: 'Laboratory', description: 'HbA1c Test', quantity: 1, unit_price: 1800, line_total: 1800 },
  ]);

  // 17. Payments
  await db.collection('payments').insertMany([
    { id: 1, receipt_number: 'RCP-2026-0001', bill_id: 1, patient_id: 1, amount: 7822.5, payment_method: 'Card', reference_number: 'TXN-CARD-90211', payment_date: daysAgoDate(2), received_by: 9, notes: 'Paid in full at billing desk' },
    { id: 2, receipt_number: 'RCP-2026-0002', bill_id: 2, patient_id: 2, amount: 10000, payment_method: 'Bank Transfer', reference_number: 'TXN-BOC-44019', payment_date: daysAgoDate(1), received_by: 9, notes: 'Inpatient admission deposit' },
  ]);

  // 18. Employees (Salaries in LKR / Rs.)
  await db.collection('employees').insertMany([
    { id: 1, employee_code: 'EMP-1001', user_id: 5, first_name: 'Chamari', last_name: 'Senanayake', role_title: 'Senior Nurse', department_id: 1, phone: '+94-77-540-1005', email: 'chamari.senanayake@hms.local', hire_date: '2022-03-15', salary: 145000, shift: 'Morning', status: 'Active', address: '12 Borella Road, Colombo 08', created_at: now, updated_at: now },
    { id: 2, employee_code: 'EMP-1002', user_id: 6, first_name: 'Tharushi', last_name: 'Gunawardena', role_title: 'Head Receptionist', department_id: 7, phone: '+94-71-650-1006', email: 'tharushi.gunawardena@hms.local', hire_date: '2021-08-01', salary: 85000, shift: 'Morning', status: 'Active', address: '84 High Level Road, Maharagama', created_at: now, updated_at: now },
    { id: 3, employee_code: 'EMP-1003', user_id: 7, first_name: 'Nuwan', last_name: 'Dissanayake', role_title: 'Lead Lab Technologist', department_id: 5, phone: '+94-77-760-1007', email: 'nuwan.dissanayake@hms.local', hire_date: '2020-11-12', salary: 160000, shift: 'Rotating', status: 'Active', address: '39 Baseline Road, Colombo 09', created_at: now, updated_at: now },
    { id: 4, employee_code: 'EMP-1004', user_id: 8, first_name: 'Sewwandi', last_name: 'Karunaratne', role_title: 'Chief Pharmacist', department_id: 6, phone: '+94-76-870-1008', email: 'sewwandi.karunaratne@hms.local', hire_date: '2019-06-20', salary: 175000, shift: 'Morning', status: 'Active', address: '205 Negombo Road, Wattala', created_at: now, updated_at: now },
    { id: 5, employee_code: 'EMP-1005', user_id: 9, first_name: 'Chathura', last_name: 'Wijesinghe', role_title: 'Senior Accountant', department_id: 7, phone: '+94-77-980-1009', email: 'chathura.wijesinghe@hms.local', hire_date: '2021-02-10', salary: 155000, shift: 'Morning', status: 'Active', address: '63 Havelock Road, Colombo 05', created_at: now, updated_at: now },
  ]);

  // 19. Attendance
  await db.collection('attendance').insertMany([
    { id: 1, employee_id: 1, attendance_date: todayISO(), check_in: '07:55:00', check_out: null, status: 'Present', notes: 'Morning ward shift', recorded_by: 1, created_at: now },
    { id: 2, employee_id: 2, attendance_date: todayISO(), check_in: '08:02:00', check_out: null, status: 'Present', notes: 'Front desk opened on time', recorded_by: 1, created_at: now },
    { id: 3, employee_id: 3, attendance_date: todayISO(), check_in: '08:15:00', check_out: null, status: 'Late', notes: 'Traffic delay notified', recorded_by: 1, created_at: now },
    { id: 4, employee_id: 4, attendance_date: todayISO(), check_in: '08:00:00', check_out: null, status: 'Present', notes: 'Pharmacy inventory audit', recorded_by: 1, created_at: now },
    { id: 5, employee_id: 5, attendance_date: todayISO(), check_in: '08:30:00', check_out: null, status: 'Present', notes: 'Billing reconciliation', recorded_by: 1, created_at: now },
  ]);

  // 20. Leave Records
  await db.collection('leave_records').insertMany([
    { id: 1, employee_id: 1, leave_type: 'Annual', start_date: addDaysISO(14), end_date: addDaysISO(18), reason: 'Family trip to Nuwara Eliya', status: 'Approved', approved_by: 1, created_at: now },
    { id: 2, employee_id: 3, leave_type: 'Sick', start_date: addDaysISO(-5), end_date: addDaysISO(-4), reason: 'Seasonal fever recovery', status: 'Approved', approved_by: 1, created_at: now },
    { id: 3, employee_id: 2, leave_type: 'Casual', start_date: addDaysISO(7), end_date: addDaysISO(7), reason: 'Personal errand', status: 'Pending', approved_by: null, created_at: now },
  ]);

  // 21. Audit Logs
  await db.collection('audit_logs').insertMany([
    { id: 1, user_id: 1, action: 'SYSTEM_SEED', entity_type: 'database', entity_id: 'v1.0.0', details: { note: 'Initial Sri Lankan HMS MongoDB dataset loaded (LKR)' }, ip_address: '127.0.0.1', created_at: now },
    { id: 2, user_id: 6, action: 'CREATE_PATIENT', entity_type: 'patients', entity_id: '1', details: { patient_code: 'PAT-2026-001' }, ip_address: '127.0.0.1', created_at: now },
    { id: 3, user_id: 9, action: 'RECORD_PAYMENT', entity_type: 'payments', entity_id: '1', details: { receipt_number: 'RCP-2026-0001', amount: 7822.5, currency: 'LKR' }, ip_address: '127.0.0.1', created_at: now },
  ]);

  // Sync auto-increment counters
  await db.collection('counters').insertMany([
    { _id: 'roles', seq: 7 },
    { _id: 'departments', seq: 7 },
    { _id: 'users', seq: 9 },
    { _id: 'doctors', seq: 4 },
    { _id: 'doctor_schedules', seq: 10 },
    { _id: 'patients', seq: 5 },
    { _id: 'patient_documents', seq: 2 },
    { _id: 'appointments', seq: 5 },
    { _id: 'admissions', seq: 2 },
    { _id: 'medical_records', seq: 2 },
    { _id: 'prescriptions', seq: 3 },
    { _id: 'laboratory_tests', seq: 4 },
    { _id: 'medicines', seq: 6 },
    { _id: 'stock_movements', seq: 4 },
    { _id: 'pharmacy_dispensing', seq: 0 },
    { _id: 'bills', seq: 3 },
    { _id: 'bill_items', seq: 8 },
    { _id: 'payments', seq: 2 },
    { _id: 'employees', seq: 5 },
    { _id: 'attendance', seq: 5 },
    { _id: 'leave_records', seq: 3 },
    { _id: 'audit_logs', seq: 3 },
  ]);

  console.log('[Seed] Done! All Sri Lankan HMS demo collections seeded successfully.');
}

seed()
  .catch((err) => {
    console.error('[Seed] Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeConnection();
  });
