const { getCollection, getNextSequence, stripId, stripIds } = require('../config/database');

async function findAll() {
  const col = await getCollection('departments');
  const docs = await col.find({ is_active: true }).sort({ name: 1 }).toArray();
  return stripIds(docs);
}

async function findById(id) {
  const col = await getCollection('departments');
  const doc = await col.findOne({ id: Number(id) });
  return stripId(doc);
}

async function create(data) {
  const col = await getCollection('departments');
  const id = await getNextSequence('departments');
  const now = new Date();
  await col.insertOne({
    id,
    name: data.name,
    code: data.code.toUpperCase(),
    description: data.description || null,
    phone: data.phone || null,
    is_active: true,
    created_at: now,
    updated_at: now,
  });
  return findById(id);
}

module.exports = {
  findAll,
  findById,
  create,
};
