const dotenv = require('dotenv');

dotenv.config({ quiet: true });

const env = {
  nodeEnv: (process.env.NODE_ENV || 'development').trim(),
  port: Number(process.env.PORT) || 5000,
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').trim(),
  db: {
    host: (process.env.DB_HOST || 'localhost').trim(),
    port: Number(process.env.DB_PORT) || 1433,
    instanceName: (process.env.DB_INSTANCE || '').trim(),
    user: (process.env.DB_USER || 'sa').trim(),
    password: (process.env.DB_PASSWORD || '').trim(),
    database: (process.env.DB_NAME || 'hospitalDB').trim(),
    encrypt: String(process.env.DB_ENCRYPT || '').trim() === 'true',
    trustServerCertificate: String(process.env.DB_TRUST_SERVER_CERTIFICATE || '').trim() !== 'false',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  },
  jwt: {
    secret: (process.env.JWT_SECRET || 'hms_dev_fallback_secret_change_me').trim(),
    expiresIn: (process.env.JWT_EXPIRES_IN || '8h').trim(),
    sessionTimeoutMinutes: Number(process.env.SESSION_TIMEOUT_MINUTES) || 30,
  },
};

module.exports = env;
