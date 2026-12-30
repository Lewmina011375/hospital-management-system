const { getCollection, getNextSequence, stripId, stripIds } = require('../config/database');

async function enrichUsers(users) {
  if (!users.length) return [];
  const [rolesCol, deptsCol] = await Promise.all([
    getCollection('roles'),
    getCollection('departments'),
  ]);
  const [roles, depts] = await Promise.all([
    rolesCol.find({}).toArray(),
    deptsCol.find({}).toArray(),
  ]);
  const roleMap = new Map(roles.map((r) => [r.id, r.name]));
  const deptMap = new Map(depts.map((d) => [d.id, d.name]));

  return users.map((u) => {
    const clean = stripId(u);
    return {
      ...clean,
      role_name: roleMap.get(clean.role_id) || null,
      department_name: clean.department_id ? deptMap.get(clean.department_id) || null : null,
    };
  });
}

function omitPassword(user) {
  if (!user) return null;
  const { password_hash, reset_token, reset_token_expires_at, ...safe } = user;
  return safe;
}

async function findById(id) {
  const usersCol = await getCollection('users');
  const doc = await usersCol.findOne({ id: Number(id) });
  if (!doc) return null;
  const [enriched] = await enrichUsers([doc]);
  return omitPassword(enriched);
}

async function findByUsernameOrEmail(identifier) {
  const usersCol = await getCollection('users');
  const doc = await usersCol.findOne({
    $or: [{ username: identifier }, { email: identifier }],
  });
  if (!doc) return null;
  const [enriched] = await enrichUsers([doc]);
  return enriched;
}

async function findAll() {
  const usersCol = await getCollection('users');
  const docs = await usersCol.find({}).sort({ id: -1 }).toArray();
  const enriched = await enrichUsers(docs);
  return enriched.map(omitPassword);
}

async function getRoles() {
  const rolesCol = await getCollection('roles');
  const docs = await rolesCol.find({}).sort({ id: 1 }).toArray();
  return stripIds(docs).map(({ id, name, description }) => ({ id, name, description }));
}

async function create(data) {
  const usersCol = await getCollection('users');
  const id = await getNextSequence('users');
  const now = new Date();
  await usersCol.insertOne({
    id,
    username: data.username,
    email: data.email,
    password_hash: data.password_hash,
    full_name: data.full_name,
    phone: data.phone || null,
    role_id: Number(data.role_id),
    department_id: data.department_id ? Number(data.department_id) : null,
    is_active: true,
    last_login_at: null,
    reset_token: null,
    reset_token_expires_at: null,
    created_at: now,
    updated_at: now,
  });
  return findById(id);
}

async function updateLastLogin(id) {
  const usersCol = await getCollection('users');
  const now = new Date();
  return usersCol.updateOne(
    { id: Number(id) },
    { $set: { last_login_at: now, updated_at: now } }
  );
}

async function updatePassword(id, passwordHash) {
  const usersCol = await getCollection('users');
  return usersCol.updateOne(
    { id: Number(id) },
    {
      $set: {
        password_hash: passwordHash,
        reset_token: null,
        reset_token_expires_at: null,
        updated_at: new Date(),
      },
    }
  );
}

async function setResetToken(id, token, expiresAt) {
  const usersCol = await getCollection('users');
  return usersCol.updateOne(
    { id: Number(id) },
    {
      $set: {
        reset_token: token,
        reset_token_expires_at: expiresAt,
        updated_at: new Date(),
      },
    }
  );
}

async function findByResetToken(token) {
  const usersCol = await getCollection('users');
  const doc = await usersCol.findOne({
    reset_token: token,
    reset_token_expires_at: { $gt: new Date() },
  });
  return stripId(doc);
}

async function logAudit({
  userId = null,
  action,
  entityType,
  entityId = null,
  details = null,
  ipAddress = null,
}) {
  try {
    const auditCol = await getCollection('audit_logs');
    const id = await getNextSequence('audit_logs');
    await auditCol.insertOne({
      id,
      user_id: userId ? Number(userId) : null,
      action,
      entity_type: entityType,
      entity_id: entityId !== null && entityId !== undefined ? String(entityId) : null,
      details: details || null,
      ip_address: ipAddress || null,
      created_at: new Date(),
    });
  } catch (err) {
    console.warn('[AuditLog] Failed to write audit log:', err.message);
  }
}

async function getAuditLogs(limit = 50) {
  const [auditCol, usersCol] = await Promise.all([
    getCollection('audit_logs'),
    getCollection('users'),
  ]);
  const [logs, users] = await Promise.all([
    auditCol.find({}).sort({ created_at: -1 }).limit(Number(limit)).toArray(),
    usersCol.find({}, { projection: { id: 1, username: 1, full_name: 1 } }).toArray(),
  ]);
  const userMap = new Map(users.map((u) => [u.id, u]));
  return logs.map((log) => {
    const clean = stripId(log);
    const user = clean.user_id ? userMap.get(clean.user_id) : null;
    return {
      ...clean,
      username: user?.username || null,
      full_name: user?.full_name || null,
    };
  });
}

module.exports = {
  findById,
  findByUsernameOrEmail,
  findAll,
  getRoles,
  create,
  updateLastLogin,
  updatePassword,
  setResetToken,
  findByResetToken,
  logAudit,
  getAuditLogs,
};
