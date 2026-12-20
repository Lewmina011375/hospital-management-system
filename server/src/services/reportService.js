const { query } = require('../config/database');

async function getDashboardSummary() {
  const [
    patientCounts,
    todayAppointments,
    revenueSummary,
    labRequests,
    pharmacyAlerts,
    recentAppointments,
    lowStockItems,
  ] = await Promise.all([
    query(`
      SELECT
        COUNT(*) AS total_patients,
        COALESCE(SUM(CASE WHEN patient_type = 'Inpatient' THEN 1 ELSE 0 END), 0) AS inpatient_count,
        COALESCE(SUM(CASE WHEN patient_type = 'Outpatient' THEN 1 ELSE 0 END), 0) AS outpatient_count
      FROM dbo.patients WHERE is_active = 1
    `),
    query(`
      SELECT
        COUNT(*) AS total_today,
        COALESCE(SUM(CASE WHEN status = 'Scheduled' THEN 1 ELSE 0 END), 0) AS scheduled_today,
        COALESCE(SUM(CASE WHEN status = 'Checked In' THEN 1 ELSE 0 END), 0) AS checked_in_today,
        COALESCE(SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END), 0) AS completed_today
      FROM dbo.appointments WHERE appointment_date = CAST(GETDATE() AS DATE)
    `),
    query(`
      SELECT
        COALESCE(SUM(total_amount), 0) AS total_billed,
        COALESCE(SUM(paid_amount), 0) AS total_collected,
        COALESCE(SUM(total_amount - paid_amount), 0) AS total_pending
      FROM dbo.bills
    `),
    query(`
      SELECT
        COUNT(*) AS total_requests,
        COALESCE(SUM(CASE WHEN report_status IN ('Requested', 'Sample Collected', 'In Progress') THEN 1 ELSE 0 END), 0) AS pending_requests,
        COALESCE(SUM(CASE WHEN report_status = 'Completed' THEN 1 ELSE 0 END), 0) AS completed_requests
      FROM dbo.laboratory_tests
    `),
    query(`
      SELECT
        COALESCE(SUM(CASE WHEN stock_quantity <= reorder_level THEN 1 ELSE 0 END), 0) AS low_stock_count,
        COALESCE(SUM(CASE WHEN expiry_date <= DATEADD(DAY, 30, CAST(GETDATE() AS DATE)) THEN 1 ELSE 0 END), 0) AS expiring_soon_count
      FROM dbo.medicines WHERE is_active = 1
    `),
    query(`
      SELECT TOP (6) a.id, a.appointment_code, a.appointment_date, a.appointment_time, a.status, a.reason,
             CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
             CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
             dep.name AS department_name
      FROM dbo.appointments a
      JOIN dbo.patients p ON p.id = a.patient_id
      JOIN dbo.doctors d ON d.id = a.doctor_id
      LEFT JOIN dbo.departments dep ON dep.id = a.department_id
      ORDER BY a.appointment_date DESC, a.appointment_time ASC
    `),
    query(`
      SELECT TOP (6) id, medicine_code, name, stock_quantity, reorder_level, expiry_date, unit
      FROM dbo.medicines
      WHERE is_active = 1
        AND (stock_quantity <= reorder_level OR expiry_date <= DATEADD(DAY, 30, CAST(GETDATE() AS DATE)))
      ORDER BY stock_quantity ASC
    `),
  ]);

  return {
    patients: patientCounts[0] || { total_patients: 0, inpatient_count: 0, outpatient_count: 0 },
    appointments: todayAppointments[0] || { total_today: 0, scheduled_today: 0, checked_in_today: 0, completed_today: 0 },
    revenue: revenueSummary[0] || { total_billed: 0, total_collected: 0, total_pending: 0 },
    laboratory: labRequests[0] || { total_requests: 0, pending_requests: 0, completed_requests: 0 },
    pharmacy: pharmacyAlerts[0] || { low_stock_count: 0, expiring_soon_count: 0 },
    recentAppointments,
    pharmacyAlertItems: lowStockItems,
  };
}

async function getPatientReport() {
  const [byType, byGender, byBloodGroup, recent] = await Promise.all([
    query('SELECT patient_type, COUNT(*) AS count FROM dbo.patients WHERE is_active = 1 GROUP BY patient_type'),
    query('SELECT gender, COUNT(*) AS count FROM dbo.patients WHERE is_active = 1 GROUP BY gender'),
    query("SELECT COALESCE(blood_group, 'Unknown') AS blood_group, COUNT(*) AS count FROM dbo.patients WHERE is_active = 1 GROUP BY COALESCE(blood_group, 'Unknown')"),
    query('SELECT TOP (20) id, patient_code, first_name, last_name, gender, patient_type, blood_group, created_at FROM dbo.patients WHERE is_active = 1 ORDER BY created_at DESC'),
  ]);
  return { byType, byGender, byBloodGroup, recent };
}

async function getAppointmentReport() {
  const [byStatus, byDepartment] = await Promise.all([
    query('SELECT status, COUNT(*) AS count FROM dbo.appointments GROUP BY status'),
    query(`
      SELECT COALESCE(dep.name, 'Unassigned') AS department_name, COUNT(*) AS count
      FROM dbo.appointments a
      LEFT JOIN dbo.departments dep ON dep.id = a.department_id
      GROUP BY COALESCE(dep.name, 'Unassigned')
    `),
  ]);
  return { byStatus, byDepartment };
}

async function getRevenueReport() {
  const [summary, byMethod, byItemType, invoices] = await Promise.all([
    query(`
      SELECT
        COUNT(*) AS invoice_count,
        COALESCE(SUM(total_amount), 0) AS total_billed,
        COALESCE(SUM(paid_amount), 0) AS total_collected,
        COALESCE(SUM(total_amount - paid_amount), 0) AS total_outstanding
      FROM dbo.bills
    `),
    query('SELECT payment_method, COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total FROM dbo.payments GROUP BY payment_method'),
    query('SELECT item_type, COUNT(*) AS count, COALESCE(SUM(line_total), 0) AS total FROM dbo.bill_items GROUP BY item_type'),
    query(`
      SELECT TOP (20) b.invoice_number, b.bill_date, b.total_amount, b.paid_amount, b.payment_status,
             CONCAT(p.first_name, ' ', p.last_name) AS patient_name
      FROM dbo.bills b JOIN dbo.patients p ON p.id = b.patient_id
      ORDER BY b.bill_date DESC
    `),
  ]);
  return { summary: summary[0], byMethod, byItemType, invoices };
}

async function getPharmacyReport() {
  const [summary, byCategory, expiring, lowStock] = await Promise.all([
    query(`
      SELECT
        COUNT(*) AS total_items,
        COALESCE(SUM(stock_quantity), 0) AS total_units,
        COALESCE(SUM(stock_quantity * unit_price), 0) AS inventory_value
      FROM dbo.medicines WHERE is_active = 1
    `),
    query(`
      SELECT category, COUNT(*) AS item_count, SUM(stock_quantity) AS total_units,
             SUM(stock_quantity * unit_price) AS category_value
      FROM dbo.medicines WHERE is_active = 1 GROUP BY category
    `),
    query(`
      SELECT medicine_code, name, batch_number, stock_quantity, expiry_date
      FROM dbo.medicines
      WHERE is_active = 1 AND expiry_date <= DATEADD(DAY, 45, CAST(GETDATE() AS DATE))
      ORDER BY expiry_date ASC
    `),
    query(`
      SELECT medicine_code, name, category, stock_quantity, reorder_level
      FROM dbo.medicines WHERE is_active = 1 AND stock_quantity <= reorder_level
      ORDER BY stock_quantity ASC
    `),
  ]);
  return { summary: summary[0], byCategory, expiring, lowStock };
}

async function getLaboratoryReport() {
  return query(`
    SELECT report_status, category, COUNT(*) AS count, COALESCE(SUM(fee), 0) AS total_fees
    FROM dbo.laboratory_tests
    GROUP BY report_status, category
    ORDER BY report_status
  `);
}

async function getStaffReport() {
  const [byDepartment, byStatus, attendanceSummary] = await Promise.all([
    query(`
      SELECT COALESCE(d.name, 'Unassigned') AS department_name, COUNT(*) AS count
      FROM dbo.employees e LEFT JOIN dbo.departments d ON d.id = e.department_id
      GROUP BY COALESCE(d.name, 'Unassigned')
    `),
    query('SELECT status, COUNT(*) AS count FROM dbo.employees GROUP BY status'),
    query('SELECT status, COUNT(*) AS count FROM dbo.attendance WHERE attendance_date = CAST(GETDATE() AS DATE) GROUP BY status'),
  ]);
  return { byDepartment, byStatus, attendanceSummary };
}

module.exports = {
  getDashboardSummary,
  getPatientReport,
  getAppointmentReport,
  getRevenueReport,
  getPharmacyReport,
  getLaboratoryReport,
  getStaffReport,
};
