const { query, insert } = require('../config/database');

async function findById(id) {
  const rows = await query(
    `SELECT TOP (1) u.id, u.username, u.email, u.full_name, u.phone, u.role_id,
            r.name AS role_name, u.department_id, d.name AS department_name,
            u.is_active, u.last_login_at, u.created_at
     FROM dbo.users u
     JOIN dbo.roles r ON r.id = u.role_id
     LEFT JOIN dbo.departments d ON d.id = u.department_id
     WHERE u.id = ?`,
    [Number(id)]
  );
  return rows[0] || null;
}

async function findByUsernameOrEmail(identifier) {
  const rows = await query(
    `SELECT TOP (1) u.*, r.name AS role_name, d.name AS department_name
     FROM dbo.users u
     JOIN dbo.roles r ON r.id = u.role_id
     LEFT JOIN dbo.departments d ON d.id = u.department_id
     WHERE u.username = ? OR u.email = ?`,
    [identifier, identifier]
  );
  return rows[0] || null;
}

async function findAll() {
  return query(
    `SELECT u.id, u.username, u.email, u.full_name, u.phone, u.role_id,
            r.name AS role_name, u.department_id, d.name AS department_name,
            u.is_active, u.last_login_at, u.created_at
     FROM dbo.users u
     JOIN dbo.roles r ON r.id = u.role_id
     LEFT JOIN dbo.departments d ON d.id = u.department_id
     ORDER BY u.id DESC`
  );
}

async function getRoles() {
  return query('SELECT id, name, description FROM dbo.roles ORDER BY id ASC');
}

async function create(data) {
  const id = await insert(
    `INSERT INTO dbo.users (username, email, password_hash, full_name, phone, role_id, department_id)
     OUTPUT INSERTED.id
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.username,
      data.email,
      data.password_hash,
      data.full_name,
      data.phone || null,
      Number(data.role_id),
      data.department_id ? Number(data.department_id) : null,
    ]
  );
  return findById(id);
}

async function updateLastLogin(id) {
  return query('UPDATE dbo.users SET last_login_at = SYSDATETIME(), updated_at = SYSDATETIME() WHERE id = ?', [Number(id)]);
}

async function updatePassword(id, passwordHash) {
  return query(
    'UPDATE dbo.users SET password_hash = ?, reset_token = NULL, reset_token_expires_at = NULL, updated_at = SYSDATETIME() WHERE id = ?',
    [passwordHash, Number(id)]
  );
}

async function setResetToken(id, token, expiresAt) {
  return query(
    'UPDATE dbo.users SET reset_token = ?, reset_token_expires_at = ?, updated_at = SYSDATETIME() WHERE id = ?',
    [token, expiresAt, Number(id)]
  );
}

async function findByResetToken(token) {
  const rows = await query(
    `SELECT TOP (1) * FROM dbo.users
     WHERE reset_token = ? AND reset_token_expires_at > SYSDATETIME()`,
    [token]
  );
  return rows[0] || null;
}

async function logAudit({ userId = null, action, entityType, entityId = null, details = null, ipAddress = null }) {
  try {
    await query(
      `INSERT INTO dbo.audit_logs (user_id, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId ? Number(userId) : null,
        action,
        entityType,
        entityId ? String(entityId) : null,
        details ? JSON.stringify(details) : null,
        ipAddress,
      ]
    );
  } catch (err) {
    console.warn('[AuditLog] Failed to write audit log:', err.message);
  }
}

async function getAuditLogs(limit = 50) {
  return query(
    `SELECT TOP (?) a.*, u.username, u.full_name
     FROM dbo.audit_logs a
     LEFT JOIN dbo.users u ON u.id = a.user_id
     ORDER BY a.created_at DESC`,
    [Number(limit)]
  );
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
