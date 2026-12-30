const {
  getCollection,
  getNextSequence,
  stripId,
  stripIds,
  todayISO,
} = require('../config/database');

async function findAllBills({ status = '', patientId = '' } = {}) {
  const [billsCol, patientsCol] = await Promise.all([
    getCollection('bills'),
    getCollection('patients'),
  ]);
  const filter = {};
  if (status) filter.payment_status = status;
  if (patientId) filter.patient_id = Number(patientId);

  const [bills, patients] = await Promise.all([
    billsCol.find(filter).sort({ created_at: -1 }).toArray(),
    patientsCol.find({}).toArray(),
  ]);
  const pMap = new Map(patients.map((p) => [p.id, p]));

  return bills.map((b) => {
    const clean = stripId(b);
    const p = pMap.get(clean.patient_id);
    return {
      ...clean,
      patient_name: p ? `${p.first_name} ${p.last_name}` : null,
      patient_code: p?.patient_code || null,
      patient_phone: p?.phone || null,
    };
  });
}

async function findBillById(id) {
  const [billsCol, itemsCol, paymentsCol, patientsCol, usersCol] = await Promise.all([
    getCollection('bills'),
    getCollection('bill_items'),
    getCollection('payments'),
    getCollection('patients'),
    getCollection('users'),
  ]);
  const doc = await billsCol.findOne({ id: Number(id) });
  if (!doc) return null;
  const clean = stripId(doc);

  const [p, items, payments, users] = await Promise.all([
    patientsCol.findOne({ id: clean.patient_id }),
    itemsCol.find({ bill_id: clean.id }).sort({ id: 1 }).toArray(),
    paymentsCol.find({ bill_id: clean.id }).sort({ payment_date: -1 }).toArray(),
    usersCol.find({}, { projection: { id: 1, full_name: 1 } }).toArray(),
  ]);
  const userMap = new Map(users.map((u) => [u.id, u.full_name]));

  return {
    ...clean,
    patient_name: p ? `${p.first_name} ${p.last_name}` : null,
    patient_code: p?.patient_code || null,
    patient_phone: p?.phone || null,
    patient_address: p?.address || null,
    items: stripIds(items),
    payments: payments.map((py) => {
      const c = stripId(py);
      return {
        ...c,
        received_by_name: c.received_by ? userMap.get(c.received_by) || null : null,
      };
    }),
  };
}

async function createBill(data, userId) {
  const [billsCol, itemsCol] = await Promise.all([
    getCollection('bills'),
    getCollection('bill_items'),
  ]);
  const year = new Date().getFullYear();
  const invoiceNumber = `INV-${year}-${Math.floor(1000 + Math.random() * 8999)}`;

  const items = Array.isArray(data.items) ? data.items : [];
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.quantity || 1) * Number(item.unit_price || 0),
    0
  );
  const taxAmount = Number(data.tax_amount ?? subtotal * 0.05);
  const discountAmount = Number(data.discount_amount || 0);
  const totalAmount = Math.max(0, subtotal + taxAmount - discountAmount);
  const billId = await getNextSequence('bills');
  const now = new Date();

  await billsCol.insertOne({
    id: billId,
    invoice_number: invoiceNumber,
    patient_id: Number(data.patient_id),
    appointment_id: data.appointment_id ? Number(data.appointment_id) : null,
    admission_id: data.admission_id ? Number(data.admission_id) : null,
    subtotal: Number(subtotal.toFixed(2)),
    tax_amount: Number(taxAmount.toFixed(2)),
    discount_amount: Number(discountAmount.toFixed(2)),
    total_amount: Number(totalAmount.toFixed(2)),
    paid_amount: 0,
    payment_status: 'Unpaid',
    notes: data.notes || null,
    bill_date: data.bill_date || todayISO(),
    due_date: data.due_date || null,
    created_by: userId ? Number(userId) : null,
    created_at: now,
    updated_at: now,
  });

  for (const item of items) {
    const qty = Number(item.quantity || 1);
    const price = Number(item.unit_price || 0);
    const itemId = await getNextSequence('bill_items');
    await itemsCol.insertOne({
      id: itemId,
      bill_id: billId,
      item_type: item.item_type || 'Other',
      description: item.description,
      quantity: qty,
      unit_price: price,
      line_total: Number((qty * price).toFixed(2)),
    });
  }

  return findBillById(billId);
}

async function recordPayment(billId, data, userId) {
  const bill = await findBillById(billId);
  if (!bill) return null;

  const [billsCol, paymentsCol] = await Promise.all([
    getCollection('bills'),
    getCollection('payments'),
  ]);
  const year = new Date().getFullYear();
  const receiptNumber = `RCP-${year}-${Math.floor(1000 + Math.random() * 8999)}`;
  const amount = Number(data.amount);
  const payId = await getNextSequence('payments');

  await paymentsCol.insertOne({
    id: payId,
    receipt_number: receiptNumber,
    bill_id: Number(billId),
    patient_id: bill.patient_id,
    amount,
    payment_method: data.payment_method || 'Cash',
    reference_number: data.reference_number || null,
    payment_date: new Date(),
    received_by: userId ? Number(userId) : null,
    notes: data.notes || null,
  });

  const newPaid = Number(bill.paid_amount) + amount;
  let newStatus = 'Partial';
  if (newPaid >= Number(bill.total_amount)) newStatus = 'Paid';
  else if (newPaid <= 0) newStatus = 'Unpaid';

  await billsCol.updateOne(
    { id: Number(billId) },
    {
      $set: {
        paid_amount: Number(newPaid.toFixed(2)),
        payment_status: newStatus,
        updated_at: new Date(),
      },
    }
  );

  return findBillById(billId);
}

async function findAllPayments() {
  const [paymentsCol, billsCol, patientsCol, usersCol] = await Promise.all([
    getCollection('payments'),
    getCollection('bills'),
    getCollection('patients'),
    getCollection('users'),
  ]);
  const [payments, bills, patients, users] = await Promise.all([
    paymentsCol.find({}).sort({ payment_date: -1 }).toArray(),
    billsCol.find({}, { projection: { id: 1, invoice_number: 1, total_amount: 1 } }).toArray(),
    patientsCol.find({}, { projection: { id: 1, first_name: 1, last_name: 1, patient_code: 1 } }).toArray(),
    usersCol.find({}, { projection: { id: 1, full_name: 1 } }).toArray(),
  ]);
  const bMap = new Map(bills.map((b) => [b.id, b]));
  const pMap = new Map(patients.map((p) => [p.id, p]));
  const uMap = new Map(users.map((u) => [u.id, u.full_name]));

  return payments.map((py) => {
    const clean = stripId(py);
    const b = bMap.get(clean.bill_id);
    const p = pMap.get(clean.patient_id);
    return {
      ...clean,
      invoice_number: b?.invoice_number || null,
      bill_total: b?.total_amount ?? null,
      patient_name: p ? `${p.first_name} ${p.last_name}` : null,
      patient_code: p?.patient_code || null,
      received_by_name: clean.received_by ? uMap.get(clean.received_by) || null : null,
    };
  });
}

module.exports = {
  findAllBills,
  findBillById,
  createBill,
  recordPayment,
  findAllPayments,
};
