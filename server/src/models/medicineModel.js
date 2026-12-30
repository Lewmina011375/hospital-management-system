const {
  getCollection,
  getNextSequence,
  stripId,
  regexContains,
  todayISO,
  addDaysISO,
} = require('../config/database');

function decorateMedicine(doc) {
  const clean = stripId(doc);
  const today = todayISO();
  const soon = addDaysISO(30);
  const expiry = String(clean.expiry_date || '').slice(0, 10);
  return {
    ...clean,
    is_low_stock: Number(clean.stock_quantity) <= Number(clean.reorder_level) ? 1 : 0,
    is_expiring_soon: expiry && expiry <= soon ? 1 : 0,
    is_expired: expiry && expiry < today ? 1 : 0,
  };
}

async function findAll({ search = '', category = '', alert = '' } = {}) {
  const col = await getCollection('medicines');
  const filter = { is_active: true };
  if (search) {
    const rx = regexContains(search);
    filter.$or = [
      { name: rx },
      { generic_name: rx },
      { medicine_code: rx },
      { batch_number: rx },
    ];
  }
  if (category) filter.category = category;

  const docs = await col.find(filter).sort({ name: 1 }).toArray();
  let items = docs.map(decorateMedicine);
  if (alert === 'low') {
    items = items.filter((m) => m.is_low_stock === 1);
  } else if (alert === 'expiry') {
    items = items.filter((m) => m.is_expiring_soon === 1);
  }
  return items;
}

async function findById(id) {
  const col = await getCollection('medicines');
  const doc = await col.findOne({ id: Number(id) });
  return stripId(doc);
}

async function create(data) {
  const col = await getCollection('medicines');
  const id = await getNextSequence('medicines');
  const code = data.medicine_code || `MED-${Math.floor(100 + Math.random() * 899)}`;
  const now = new Date();

  await col.insertOne({
    id,
    medicine_code: code,
    name: data.name,
    generic_name: data.generic_name || null,
    category: data.category,
    manufacturer: data.manufacturer || null,
    batch_number: data.batch_number,
    unit_price: Number(data.unit_price || 0),
    stock_quantity: Number(data.stock_quantity || 0),
    reorder_level: Number(data.reorder_level || 20),
    unit: data.unit || 'Tablet',
    expiry_date: data.expiry_date,
    is_active: true,
    created_at: now,
    updated_at: now,
  });
  return findById(id);
}

async function update(id, data) {
  const allowed = [
    'name', 'generic_name', 'category', 'manufacturer',
    'batch_number', 'unit_price', 'stock_quantity', 'reorder_level', 'unit', 'expiry_date',
  ];
  const updates = {};
  for (const field of allowed) {
    if (Object.prototype.hasOwnProperty.call(data, field)) {
      let val = data[field] === '' ? null : data[field];
      if (['unit_price', 'stock_quantity', 'reorder_level'].includes(field) && val !== null) {
        val = Number(val);
      }
      updates[field] = val;
    }
  }
  if (Object.keys(updates).length === 0) return findById(id);
  updates.updated_at = new Date();
  const col = await getCollection('medicines');
  await col.updateOne({ id: Number(id) }, { $set: updates });
  return findById(id);
}

async function adjustStock(id, { movement_type, quantity, reference_note }, userId) {
  const [medCol, movCol] = await Promise.all([
    getCollection('medicines'),
    getCollection('stock_movements'),
  ]);
  const med = await findById(id);
  if (!med) return null;

  const qty = Number(quantity);
  const delta = movement_type === 'IN' ? qty : movement_type === 'ADJUSTMENT' ? qty : -qty;
  const nextQty = Math.max(0, Number(med.stock_quantity) + delta);

  await medCol.updateOne(
    { id: Number(id) },
    { $set: { stock_quantity: nextQty, updated_at: new Date() } }
  );

  const movId = await getNextSequence('stock_movements');
  await movCol.insertOne({
    id: movId,
    medicine_id: Number(id),
    movement_type,
    quantity: Math.abs(qty),
    reference_note: reference_note || null,
    performed_by: userId ? Number(userId) : null,
    created_at: new Date(),
  });
  return findById(id);
}

async function getStockMovements(limit = 50) {
  const [movCol, medCol, usersCol] = await Promise.all([
    getCollection('stock_movements'),
    getCollection('medicines'),
    getCollection('users'),
  ]);
  const [movs, meds, users] = await Promise.all([
    movCol.find({}).sort({ created_at: -1 }).limit(Number(limit)).toArray(),
    medCol.find({}, { projection: { id: 1, name: 1, medicine_code: 1 } }).toArray(),
    usersCol.find({}, { projection: { id: 1, full_name: 1 } }).toArray(),
  ]);
  const medMap = new Map(meds.map((m) => [m.id, m]));
  const userMap = new Map(users.map((u) => [u.id, u.full_name]));

  return movs.map((sm) => {
    const clean = stripId(sm);
    const med = medMap.get(clean.medicine_id);
    return {
      ...clean,
      medicine_name: med?.name || null,
      medicine_code: med?.medicine_code || null,
      performed_by_name: clean.performed_by ? userMap.get(clean.performed_by) || null : null,
    };
  });
}

async function dispensePrescription(
  { prescription_id, patient_id, medicine_id, quantity_dispensed },
  userId
) {
  const med = await findById(medicine_id);
  if (!med) return null;

  const qty = Number(quantity_dispensed);
  const total = Number(med.unit_price) * qty;

  const [dispCol, rxCol] = await Promise.all([
    getCollection('pharmacy_dispensing'),
    getCollection('prescriptions'),
  ]);
  const dispId = await getNextSequence('pharmacy_dispensing');
  await dispCol.insertOne({
    id: dispId,
    prescription_id: prescription_id ? Number(prescription_id) : null,
    patient_id: Number(patient_id),
    medicine_id: Number(medicine_id),
    quantity_dispensed: qty,
    unit_price: Number(med.unit_price),
    total_price: total,
    dispensed_by: userId ? Number(userId) : null,
    dispensed_at: new Date(),
  });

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
    await rxCol.updateOne(
      { id: Number(prescription_id) },
      { $set: { status: 'Dispensed' } }
    );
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
