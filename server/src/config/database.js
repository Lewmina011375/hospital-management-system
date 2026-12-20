const sql = require('mssql');
const env = require('./environment');

const config = {
  server: env.db.host,
  port: env.db.instanceName ? undefined : env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  pool: {
    max: env.db.connectionLimit,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  options: {
    encrypt: env.db.encrypt,
    trustServerCertificate: env.db.trustServerCertificate,
    ...(env.db.instanceName ? { instanceName: env.db.instanceName } : {}),
  },
};

let poolPromise = null;

function getPool() {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(config)
      .connect()
      .catch((err) => {
        poolPromise = null;
        throw err;
      });
  }
  return poolPromise;
}

async function testConnection() {
  const pool = await getPool();
  await pool.request().query('SELECT 1 AS ok');
  return true;
}

/**
 * Converts positional `?` placeholders to SQL Server named parameters (`@p0`, `@p1`, ...)
 * and executes via a pooled ConnectionPool request.
 */
async function query(queryText, params = []) {
  const pool = await getPool();
  const request = pool.request();

  let index = 0;
  const parsedSql = queryText.replace(/\?/g, () => {
    const paramName = `p${index}`;
    request.input(paramName, params[index] === undefined ? null : params[index]);
    index += 1;
    return `@${paramName}`;
  });

  const result = await request.query(parsedSql);
  if (result.recordset) {
    return result.recordset;
  }
  return result;
}

/**
 * Executes an INSERT statement containing `OUTPUT INSERTED.id` and returns the new row ID.
 */
async function insert(queryText, params = []) {
  const rows = await query(queryText, params);
  return rows[0]?.id;
}

module.exports = {
  sql,
  getPool,
  query,
  insert,
  testConnection,
};
