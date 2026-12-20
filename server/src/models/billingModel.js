const { query, insert } = require('../config/database');

async function findAllBills({ status = '', patientId = '' } = {}) {
  let sql = `
    SELECT b.*,
           CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
           p.patient_code,
           p.phone AS patient_phone
    FROM dbo.bills b
    JOIN dbo.patients p ON p.id = b.patient_id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    sql += ' AND b.payment_status = ?';
    params.push(status);
  }
  if (patientId) {
    sql += ' AND b.patient_id = ?';
    params.push(Number(patientId));
  }

  sql += ' ORDER BY b.created_at DESC';
  return query(sql, params);
}

async function findBillById(id) {
  const rows = await query(
    `SELECT TOP (1) b.*,
            CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
            p.patient_code,
            p.phone AS patient_phone,
            p.address AS patient_address
     FROM dbo.bills b
     JOIN dbo.patients p ON p.id = b.patient_id
     WHERE b.id = ?`,
    [Number(id)]
  );
  if (!rows[0]) return null;

  const items = await query('SELECT * FROM dbo.bill_items WHERE bill_id = ? ORDER BY id ASC', [Number(id)]);
  const payments = await query(
    `SELECT py.*, u.full_name AS received_by_name
     FROM dbo.payments py
     LEFT JOIN dbo.users u ON u.id = py.received_by
     WHERE py.bill_id = ?
     ORDER BY py.payment_date DESC`,
    [Number(id)]
  );

  return { ...rows[0], items, payments };
}

async function createBill(data, userId) {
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

  const billId = await insert(
    `INSERT INTO dbo.bills (
      invoice_number, patient_id, appointment_id, admission_id,
      subtotal, tax_amount, discount_amount, total_amount, paid_amount,
      payment_status, notes, bill_date, due_date, created_by
    )
    OUTPUT INSERTED.id
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'Unpaid', ?, ?, ?, ?)`,
    [
      invoiceNumber,
      Number(data.patient_id),
      data.appointment_id ? Number(data.appointment_id) : null,
      data.admission_id ? Number(data.admission_id) : null,
      Number(subtotal.toFixed(2)),
      Number(taxAmount.toFixed(2)),
      Number(discountAmount.toFixed(2)),
      Number(totalAmount.toFixed(2)),
      data.notes || null,
      data.bill_date || new Date().toISOString().slice(0, 10),
      data.due_date || null,
      userId ? Number(userId) : null,
    ]
  );

  for (const item of items) {
    const qty = Number(item.quantity || 1);
    const price = Number(item.unit_price || 0);
    await query(
      `INSERT INTO dbo.bill_items (bill_id, item_type, description, quantity, unit_price, line_total)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [billId, item.item_type || 'Other', item.description, qty, price, Number((qty * price).toFixed(2))]
    );
  }

  return findBillById(billId);
}

async function recordPayment(billId, data, userId) {
  const bill = await findBillById(billId);
  if (!bill) return null;

  const year = new Date().getFullYear();
  const receiptNumber = `RCP-${year}-${Math.floor(1000 + Math.random() * 8999)}`;
  const amount = Number(data.amount);

  await query(
    `INSERT INTO dbo.payments (
      receipt_number, bill_id, patient_id, amount, payment_method, reference_number, received_by, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      receiptNumber,
      Number(billId),
      bill.patient_id,
      amount,
      data.payment_method || 'Cash',
      data.reference_number || null,
      userId ? Number(userId) : null,
      data.notes || null,
    ]
  );

  const newPaid = Number(bill.paid_amount) + amount;
  let newStatus = 'Partial';
  if (newPaid >= Number(bill.total_amount)) {
    newStatus = 'Paid';
  } else if (newPaid <= 0) {
    newStatus = 'Unpaid';
  }

  await query(
    'UPDATE dbo.bills SET paid_amount = ?, payment_status = ?, updated_at = SYSDATETIME() WHERE id = ?',
    [Number(newPaid.toFixed(2)), newStatus, Number(billId)]
  );

  return findBillById(billId);
}

async function findAllPayments() {
  return query(
    `SELECT py.*,
            b.invoice_number,
            b.total_amount AS bill_total,
            CONCAT(p.first_name, ' ', p.last_name) AS patient_name,
            p.patient_code,
            u.full_name AS received_by_name
     FROM dbo.payments py
     JOIN dbo.bills b ON b.id = py.bill_id
     JOIN dbo.patients p ON p.id = py.patient_id
     LEFT JOIN dbo.users u ON u.id = py.received_by
     ORDER BY py.payment_date DESC`
  );
}

module.exports = {
  findAllBills,
  findBillById,
  createBill,
  recordPayment,
  findAllPayments,
};
