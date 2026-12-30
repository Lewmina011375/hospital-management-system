const {
  getCollection,
  stripId,
  todayISO,
  addDaysISO,
} = require('../config/database');

function countBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const key = keyFn(item);
    map.set(key, (map.get(key) || 0) + 1);
  }
  return Array.from(map.entries());
}

async function getDashboardSummary() {
  const today = todayISO();
  const soon = addDaysISO(30);

  const [
    patientsCol,
    appointmentsCol,
    billsCol,
    labsCol,
    medsCol,
    doctorsCol,
    deptsCol,
  ] = await Promise.all([
    getCollection('patients'),
    getCollection('appointments'),
    getCollection('bills'),
    getCollection('laboratory_tests'),
    getCollection('medicines'),
    getCollection('doctors'),
    getCollection('departments'),
  ]);

  const [patients, appointments, bills, labs, meds, doctors, depts] = await Promise.all([
    patientsCol.find({ is_active: true }).toArray(),
    appointmentsCol.find({}).sort({ appointment_date: -1, appointment_time: 1 }).toArray(),
    billsCol.find({}).toArray(),
    labsCol.find({}).toArray(),
    medsCol.find({ is_active: true }).toArray(),
    doctorsCol.find({}).toArray(),
    deptsCol.find({}).toArray(),
  ]);

  const pMap = new Map(patients.map((p) => [p.id, p]));
  const dMap = new Map(doctors.map((d) => [d.id, d]));
  const deptMap = new Map(depts.map((d) => [d.id, d.name]));

  const todayApts = appointments.filter((a) => String(a.appointment_date).slice(0, 10) === today);
  const totalBilled = bills.reduce((sum, b) => sum + Number(b.total_amount || 0), 0);
  const totalCollected = bills.reduce((sum, b) => sum + Number(b.paid_amount || 0), 0);

  const lowStock = meds.filter((m) => Number(m.stock_quantity) <= Number(m.reorder_level));
  const expiringSoon = meds.filter((m) => String(m.expiry_date).slice(0, 10) <= soon);

  const recentAppointments = appointments.slice(0, 6).map((a) => {
    const p = pMap.get(a.patient_id);
    const d = dMap.get(a.doctor_id);
    return {
      id: a.id,
      appointment_code: a.appointment_code,
      appointment_date: a.appointment_date,
      appointment_time: a.appointment_time,
      status: a.status,
      reason: a.reason,
      patient_name: p ? `${p.first_name} ${p.last_name}` : null,
      doctor_name: d ? `${d.first_name} ${d.last_name}` : null,
      department_name: a.department_id ? deptMap.get(a.department_id) || null : null,
    };
  });

  const pharmacyAlertItems = meds
    .filter(
      (m) =>
        Number(m.stock_quantity) <= Number(m.reorder_level) ||
        String(m.expiry_date).slice(0, 10) <= soon
    )
    .sort((a, b) => Number(a.stock_quantity) - Number(b.stock_quantity))
    .slice(0, 6)
    .map((m) => ({
      id: m.id,
      medicine_code: m.medicine_code,
      name: m.name,
      stock_quantity: m.stock_quantity,
      reorder_level: m.reorder_level,
      expiry_date: m.expiry_date,
      unit: m.unit,
    }));

  return {
    patients: {
      total_patients: patients.length,
      inpatient_count: patients.filter((p) => p.patient_type === 'Inpatient').length,
      outpatient_count: patients.filter((p) => p.patient_type === 'Outpatient').length,
    },
    appointments: {
      total_today: todayApts.length,
      scheduled_today: todayApts.filter((a) => a.status === 'Scheduled').length,
      checked_in_today: todayApts.filter((a) => a.status === 'Checked In').length,
      completed_today: todayApts.filter((a) => a.status === 'Completed').length,
    },
    revenue: {
      total_billed: Number(totalBilled.toFixed(2)),
      total_collected: Number(totalCollected.toFixed(2)),
      total_pending: Number((totalBilled - totalCollected).toFixed(2)),
    },
    laboratory: {
      total_requests: labs.length,
      pending_requests: labs.filter((l) =>
        ['Requested', 'Sample Collected', 'In Progress'].includes(l.report_status)
      ).length,
      completed_requests: labs.filter((l) => l.report_status === 'Completed').length,
    },
    pharmacy: {
      low_stock_count: lowStock.length,
      expiring_soon_count: expiringSoon.length,
    },
    recentAppointments,
    pharmacyAlertItems,
  };
}

async function getPatientReport() {
  const patientsCol = await getCollection('patients');
  const patients = await patientsCol.find({ is_active: true }).sort({ created_at: -1 }).toArray();

  return {
    byType: countBy(patients, (p) => p.patient_type).map(([patient_type, count]) => ({
      patient_type,
      count,
    })),
    byGender: countBy(patients, (p) => p.gender).map(([gender, count]) => ({ gender, count })),
    byBloodGroup: countBy(patients, (p) => p.blood_group || 'Unknown').map(
      ([blood_group, count]) => ({ blood_group, count })
    ),
    recent: patients.slice(0, 20).map((p) => ({
      id: p.id,
      patient_code: p.patient_code,
      first_name: p.first_name,
      last_name: p.last_name,
      gender: p.gender,
      patient_type: p.patient_type,
      blood_group: p.blood_group,
      created_at: p.created_at,
    })),
  };
}

async function getAppointmentReport() {
  const [aptsCol, deptsCol] = await Promise.all([
    getCollection('appointments'),
    getCollection('departments'),
  ]);
  const [apts, depts] = await Promise.all([
    aptsCol.find({}).toArray(),
    deptsCol.find({}).toArray(),
  ]);
  const deptMap = new Map(depts.map((d) => [d.id, d.name]));

  return {
    byStatus: countBy(apts, (a) => a.status).map(([status, count]) => ({ status, count })),
    byDepartment: countBy(apts, (a) => deptMap.get(a.department_id) || 'Unassigned').map(
      ([department_name, count]) => ({ department_name, count })
    ),
  };
}

async function getRevenueReport() {
  const [billsCol, paymentsCol, itemsCol, patientsCol] = await Promise.all([
    getCollection('bills'),
    getCollection('payments'),
    getCollection('bill_items'),
    getCollection('patients'),
  ]);
  const [bills, payments, items, patients] = await Promise.all([
    billsCol.find({}).sort({ bill_date: -1 }).toArray(),
    paymentsCol.find({}).toArray(),
    itemsCol.find({}).toArray(),
    patientsCol.find({}).toArray(),
  ]);
  const pMap = new Map(patients.map((p) => [p.id, `${p.first_name} ${p.last_name}`]));

  const totalBilled = bills.reduce((s, b) => s + Number(b.total_amount || 0), 0);
  const totalCollected = bills.reduce((s, b) => s + Number(b.paid_amount || 0), 0);

  const methodMap = new Map();
  for (const py of payments) {
    const entry = methodMap.get(py.payment_method) || { count: 0, total: 0 };
    entry.count += 1;
    entry.total += Number(py.amount || 0);
    methodMap.set(py.payment_method, entry);
  }

  const itemTypeMap = new Map();
  for (const it of items) {
    const entry = itemTypeMap.get(it.item_type) || { count: 0, total: 0 };
    entry.count += 1;
    entry.total += Number(it.line_total || 0);
    itemTypeMap.set(it.item_type, entry);
  }

  return {
    summary: {
      invoice_count: bills.length,
      total_billed: Number(totalBilled.toFixed(2)),
      total_collected: Number(totalCollected.toFixed(2)),
      total_outstanding: Number((totalBilled - totalCollected).toFixed(2)),
    },
    byMethod: Array.from(methodMap.entries()).map(([payment_method, val]) => ({
      payment_method,
      count: val.count,
      total: Number(val.total.toFixed(2)),
    })),
    byItemType: Array.from(itemTypeMap.entries()).map(([item_type, val]) => ({
      item_type,
      count: val.count,
      total: Number(val.total.toFixed(2)),
    })),
    invoices: bills.slice(0, 20).map((b) => ({
      invoice_number: b.invoice_number,
      bill_date: b.bill_date,
      total_amount: b.total_amount,
      paid_amount: b.paid_amount,
      payment_status: b.payment_status,
      patient_name: pMap.get(b.patient_id) || null,
    })),
  };
}

async function getPharmacyReport() {
  const medsCol = await getCollection('medicines');
  const meds = await medsCol.find({ is_active: true }).toArray();
  const limitDate = addDaysISO(45);

  const totalUnits = meds.reduce((s, m) => s + Number(m.stock_quantity || 0), 0);
  const inventoryValue = meds.reduce(
    (s, m) => s + Number(m.stock_quantity || 0) * Number(m.unit_price || 0),
    0
  );

  const catMap = new Map();
  for (const m of meds) {
    const entry = catMap.get(m.category) || { item_count: 0, total_units: 0, category_value: 0 };
    entry.item_count += 1;
    entry.total_units += Number(m.stock_quantity || 0);
    entry.category_value += Number(m.stock_quantity || 0) * Number(m.unit_price || 0);
    catMap.set(m.category, entry);
  }

  return {
    summary: {
      total_items: meds.length,
      total_units: totalUnits,
      inventory_value: Number(inventoryValue.toFixed(2)),
    },
    byCategory: Array.from(catMap.entries()).map(([category, val]) => ({
      category,
      item_count: val.item_count,
      total_units: val.total_units,
      category_value: Number(val.category_value.toFixed(2)),
    })),
    expiring: meds
      .filter((m) => String(m.expiry_date).slice(0, 10) <= limitDate)
      .sort((a, b) => String(a.expiry_date).localeCompare(String(b.expiry_date)))
      .map((m) => ({
        medicine_code: m.medicine_code,
        name: m.name,
        batch_number: m.batch_number,
        stock_quantity: m.stock_quantity,
        expiry_date: m.expiry_date,
      })),
    lowStock: meds
      .filter((m) => Number(m.stock_quantity) <= Number(m.reorder_level))
      .sort((a, b) => Number(a.stock_quantity) - Number(b.stock_quantity))
      .map((m) => ({
        medicine_code: m.medicine_code,
        name: m.name,
        category: m.category,
        stock_quantity: m.stock_quantity,
        reorder_level: m.reorder_level,
      })),
  };
}

async function getLaboratoryReport() {
  const labsCol = await getCollection('laboratory_tests');
  const labs = await labsCol.find({}).toArray();
  const groupMap = new Map();

  for (const l of labs) {
    const key = `${l.report_status}||${l.category}`;
    const entry = groupMap.get(key) || {
      report_status: l.report_status,
      category: l.category,
      count: 0,
      total_fees: 0,
    };
    entry.count += 1;
    entry.total_fees += Number(l.fee || 0);
    groupMap.set(key, entry);
  }

  return Array.from(groupMap.values())
    .map((g) => ({ ...g, total_fees: Number(g.total_fees.toFixed(2)) }))
    .sort((a, b) => a.report_status.localeCompare(b.report_status));
}

async function getStaffReport() {
  const today = todayISO();
  const [empCol, deptsCol, attCol] = await Promise.all([
    getCollection('employees'),
    getCollection('departments'),
    getCollection('attendance'),
  ]);
  const [emps, depts, att] = await Promise.all([
    empCol.find({}).toArray(),
    deptsCol.find({}).toArray(),
    attCol.find({ attendance_date: today }).toArray(),
  ]);
  const deptMap = new Map(depts.map((d) => [d.id, d.name]));

  return {
    byDepartment: countBy(emps, (e) => deptMap.get(e.department_id) || 'Unassigned').map(
      ([department_name, count]) => ({ department_name, count })
    ),
    byStatus: countBy(emps, (e) => e.status).map(([status, count]) => ({ status, count })),
    attendanceSummary: countBy(att, (a) => a.status).map(([status, count]) => ({ status, count })),
  };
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
