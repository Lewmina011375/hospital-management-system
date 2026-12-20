const { query, insert } = require('../config/database');

async function findAll({ search = '', category = '', alert = '' } = {}) {
  let sql = `
    SELECT m.*,
           CASE WHEN m.stock_quantity <= m.reorder_level THEN 1 ELSE 0 END AS is_low_stock,
           CASE WHEN m.expiry_date <= DATEADD(DAY, 30, CAST(GETDATE() AS DATE)) THEN 1 ELSE 0 END AS is_expiring_soon,
           CASE WHEN m.expiry_date < CAST(GETDATE() AS DATE) THEN 1 ELSE 0 END AS is_expired
    FROM dbo.medicines m
    WHERE m.is_active = 1
  `;
  const params = [];

  if (search) {
    const like = `%${search}%`;
    sql += ' AND (m.name LIKE ? OR m.generic_name LIKE ? OR m.medicine_code LIKE ? OR m.batch_number LIKE ?)';
    params.push(like, like, like, like);
  }
  if (category) {
    sql += ' AND m.category = ?';
    params.push(category);
  }
  if (alert === 'low') {
    sql += ' AND m.stock_quantity <= m.reorder_level';
  } else if (alert === 'expiry') {
    sql += ' AND m.expiry_date <= DATEADD(DAY, 30, CAST(GETDATE() AS DATE))';
  }

  sql += ' ORDER BY m.name ASC';
  return query(sql, params);
}

async function findById(id) {
  const rows = await query('SELECT TOP (1) * FROM dbo.medicines WHERE id = ?', [Number(id)]);
  return rows[0] || null;
}

async function create(data) {
  const code = data.medicine_code || `MED-${Math.floor(100 + Math.random() * 899)}`;
  const id = await insert(
    `INSERT INTO dbo.medicines (
      medicine_code, name, generic_name, category, manufacturer,
      batch_number, unit_price, stock_quantity, reorder_level, unit, expiry_date
    )
    OUTPUT INSERTED.id
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      code,
      data.name,
      data.generic_name || null,
      data.category,
      data.manufacturer || null,
      data.batch_number,
      Number(data.unit_price || 0),
      Number(data.stock_quantity || 0),
      Number(data.reorder_level || 20),
      data.unit || 'Tablet',
      data.expiry_date,
    ]
  );
  return findById(id);
}

async function update(id, data) {
  const allowed = [
    'name', 'generic_name', 'category', 'manufacturer',
    'batch_number', 'unit_price', 'stock_quantity', 'reorder_level', 'unit', 'expiry_date',
  ];
  const updates = [];
  const params = [];

  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      updates.push(`${field} = ?`);
      params.push(data[field] === '' ? null : data[field]);
    }
  }
  if (updates.length === 0) return findById(id);
  updates.push('updated_at = SYSDATETIME()');
  params.push(Number(id));
  await query(`UPDATE dbo.medicines SET ${updates.join(', ')} WHERE id = ?`, params);
  return findById(id);
}

async function adjustStock(id, { movement_type, quantity, reference_note }, userId) {
  const qty = Number(quantity);
  const delta = movement_type === 'IN' ? qty : movement_type === 'ADJUSTMENT' ? qty : -qty;

  await query(
    `UPDATE dbo.medicines
     SET stock_quantity = CASE WHEN stock_quantity + ? < 0 THEN 0 ELSE stock_quantity + ? END,
         updated_at = SYSDATETIME()
     WHERE id = ?`,
    [delta, delta, Number(id)]
  );
  await query(
    `INSERT INTO dbo.stock_movements (medicine_id, movement_type, quantity, reference_note, performed_by)
     VALUES (?, ?, ?, ?, ?)`,
    [Number(id), movement_type, Math.abs(qty), reference_note || null, userId ? Number(userId) : null]
  );
  return findById(id);
}

async function getStockMovements(limit = 50) {
  return query(
    `SELECT TOP (?) sm.*, m.name AS medicine_name, m.medicine_code, u.full_name AS performed_by_name
     FROM dbo.stock_movements sm
     JOIN dbo.medicines m ON m.id = sm.medicine_id
     LEFT JOIN dbo.users u ON u.id = sm.performed_by
     ORDER BY sm.created_at DESC`,
    [Number(limit)]
  );
}

async function dispensePrescription({ prescription_id, patient_id, medicine_id, quantity_dispensed }, userId) {
  const med = await findById(medicine_id);
  if (!med) return null;

  const qty = Number(quantity_dispensed);
  const total = Number(med.unit_price) * qty;

  await query(
    `INSERT INTO dbo.pharmacy_dispensing (
      prescription_id, patient_id, medicine_id, quantity_dispensed, unit_price, total_price, dispensed_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      prescription_id ? Number(prescription_id) : null,
      Number(patient_id),
      Number(medicine_id),
      qty,
      Number(med.unit_price),
      total,
      userId ? Number(userId) : null,
    ]
  );

  await adjustStock(
    medicine_id,
    {
      movement_type: 'OUT',
      quantity: qty,
      reference_note: `Dispensed${prescription_id ? ` RX #${prescription_id}` : ''}`,
    },
    userId
  );

  if (prescription_id) {
    await query("UPDATE dbo.prescriptions SET status = 'Dispensed' WHERE id = ?", [Number(prescription_id)]);
  }
  return { total, medicine: await findById(medicine_id) };
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  adjustStock,
  getStockMovements,
  dispensePrescription,
};
