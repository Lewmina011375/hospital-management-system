const { MongoClient } = require('mongodb');
const env = require('./environment');

let client = null;
let clientPromise = null;
let indexesPromise = null;

function createConnectionError(message) {
  const err = new Error(message);
  err.code = 'MONGO_UNAVAILABLE';
  return err;
}

async function getClient() {
  if (!env.db.uri) {
    throw createConnectionError(
      'MONGODB_URI is not configured. Please add it to server/.env or Vercel environment variables.'
    );
  }

  if (!clientPromise) {
    client = new MongoClient(env.db.uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    clientPromise = client.connect().catch((err) => {
      clientPromise = null;
      client = null;
      throw err;
    });
  }

  return clientPromise;
}

async function getDb() {
  const connected = await getClient();
  const db = connected.db(env.db.name);
  if (!indexesPromise) {
    indexesPromise = ensureIndexes(db).catch((err) => {
      indexesPromise = null;
      console.warn('[HMS] Index setup warning:', err.message);
    });
  }
  await indexesPromise;
  return db;
}

async function getCollection(name) {
  const db = await getDb();
  return db.collection(name);
}

async function ensureIndexes(db) {
  await Promise.all([
    db.collection('roles').createIndex({ id: 1 }, { unique: true }),
    db.collection('roles').createIndex({ name: 1 }, { unique: true }),
    db.collection('departments').createIndex({ id: 1 }, { unique: true }),
    db.collection('departments').createIndex({ code: 1 }, { unique: true }),
    db.collection('users').createIndex({ id: 1 }, { unique: true }),
    db.collection('users').createIndex({ username: 1 }, { unique: true }),
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('patients').createIndex({ id: 1 }, { unique: true }),
    db.collection('patients').createIndex({ patient_code: 1 }, { unique: true }),
    db.collection('patient_documents').createIndex({ id: 1 }, { unique: true }),
    db.collection('patient_documents').createIndex({ patient_id: 1 }),
    db.collection('doctors').createIndex({ id: 1 }, { unique: true }),
    db.collection('doctors').createIndex({ doctor_code: 1 }, { unique: true }),
    db.collection('doctors').createIndex({ license_number: 1 }, { unique: true }),
    db.collection('doctors').createIndex({ email: 1 }, { unique: true }),
    db.collection('doctor_schedules').createIndex({ id: 1 }, { unique: true }),
    db.collection('doctor_schedules').createIndex(
      { doctor_id: 1, day_of_week: 1, start_time: 1 },
      { unique: true }
    ),
    db.collection('appointments').createIndex({ id: 1 }, { unique: true }),
    db.collection('appointments').createIndex({ appointment_code: 1 }, { unique: true }),
    db.collection('appointments').createIndex({ doctor_id: 1, appointment_date: 1 }),
    db.collection('admissions').createIndex({ id: 1 }, { unique: true }),
    db.collection('admissions').createIndex({ admission_code: 1 }, { unique: true }),
    db.collection('medical_records').createIndex({ id: 1 }, { unique: true }),
    db.collection('medical_records').createIndex({ record_code: 1 }, { unique: true }),
    db.collection('prescriptions').createIndex({ id: 1 }, { unique: true }),
    db.collection('prescriptions').createIndex({ medical_record_id: 1 }),
    db.collection('laboratory_tests').createIndex({ id: 1 }, { unique: true }),
    db.collection('laboratory_tests').createIndex({ lab_code: 1 }, { unique: true }),
    db.collection('medicines').createIndex({ id: 1 }, { unique: true }),
    db.collection('medicines').createIndex({ medicine_code: 1 }, { unique: true }),
    db.collection('stock_movements').createIndex({ id: 1 }, { unique: true }),
    db.collection('pharmacy_dispensing').createIndex({ id: 1 }, { unique: true }),
    db.collection('bills').createIndex({ id: 1 }, { unique: true }),
    db.collection('bills').createIndex({ invoice_number: 1 }, { unique: true }),
    db.collection('bill_items').createIndex({ id: 1 }, { unique: true }),
    db.collection('bill_items').createIndex({ bill_id: 1 }),
    db.collection('payments').createIndex({ id: 1 }, { unique: true }),
    db.collection('payments').createIndex({ receipt_number: 1 }, { unique: true }),
    db.collection('employees').createIndex({ id: 1 }, { unique: true }),
    db.collection('employees').createIndex({ employee_code: 1 }, { unique: true }),
    db.collection('employees').createIndex({ email: 1 }, { unique: true }),
    db.collection('attendance').createIndex({ id: 1 }, { unique: true }),
    db.collection('attendance').createIndex(
      { employee_id: 1, attendance_date: 1 },
      { unique: true }
    ),
    db.collection('leave_records').createIndex({ id: 1 }, { unique: true }),
    db.collection('audit_logs').createIndex({ id: 1 }, { unique: true }),
    db.collection('audit_logs').createIndex({ created_at: -1 }),
  ]);
}

async function getNextSequence(sequenceName) {
  const counters = await getCollection('counters');
  const result = await counters.findOneAndUpdate(
    { _id: sequenceName },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return result.seq;
}

function stripId(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest;
}

function stripIds(docs) {
  return docs.map(stripId);
}

function regexContains(term) {
  const escaped = String(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(escaped, 'i');
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysISO(days) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function testConnection() {
  const db = await getDb();
  await db.command({ ping: 1 });
  return true;
}

async function closeConnection() {
  if (client) {
    await client.close();
    client = null;
    clientPromise = null;
    indexesPromise = null;
  }
}

module.exports = {
  getClient,
  getDb,
  getCollection,
  getNextSequence,
  stripId,
  stripIds,
  regexContains,
  todayISO,
  addDaysISO,
  ensureIndexes,
  testConnection,
  closeConnection,
};
