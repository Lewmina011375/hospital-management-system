const dotenv = require('dotenv');

dotenv.config({ quiet: true });

const env = {
  nodeEnv: (process.env.NODE_ENV || 'development').trim(),
  port: Number(process.env.PORT) || 5000,
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').trim(),
  db: {
    uri: (process.env.MONGODB_URI || '').trim(),
    name: (process.env.MONGODB_DB_NAME || process.env.DB_NAME || 'hospitalDB').trim(),
  },
  jwt: {
    secret: (process.env.JWT_SECRET || 'hms_dev_fallback_secret_change_me').trim(),
    expiresIn: (process.env.JWT_EXPIRES_IN || '8h').trim(),
    sessionTimeoutMinutes: Number(process.env.SESSION_TIMEOUT_MINUTES) || 30,
  },
};

module.exports = env;
