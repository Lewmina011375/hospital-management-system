const app = require('./app');
const env = require('./config/environment');
const { testConnection } = require('./config/database');

async function startServer() {
  try {
    await testConnection();
    console.log('[HMS] Connected to Microsoft SQL Server database:', env.db.database);
  } catch (err) {
    console.warn('[HMS] Warning: Could not connect to SQL Server at startup:', err.message);
    console.warn('[HMS] API will start, but database routes require a running SQL Server instance.');
  }

  app.listen(env.port, () => {
    console.log(`[HMS] Server listening on http://localhost:${env.port}`);
    console.log(`[HMS] Health endpoint: http://localhost:${env.port}/api/health`);
  });
}

startServer();
