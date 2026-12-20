const { query, insert } = require('../config/database');

async function findAll() {
  return query('SELECT * FROM dbo.departments WHERE is_active = 1 ORDER BY name ASC');
}

async function findById(id) {
  const rows = await query('SELECT TOP (1) * FROM dbo.departments WHERE id = ?', [Number(id)]);
  return rows[0] || null;
}

async function create(data) {
  const id = await insert(
    `INSERT INTO dbo.departments (name, code, description, phone)
     OUTPUT INSERTED.id
     VALUES (?, ?, ?, ?)`,
    [data.name, data.code.toUpperCase(), data.description || null, data.phone || null]
  );
  return findById(id);
}

module.exports = {
  findAll,
  findById,
  create,
};
