const patientModel = require('../models/patientModel');
const medicalRecordModel = require('../models/medicalRecordModel');
const appointmentModel = require('../models/appointmentModel');
const laboratoryModel = require('../models/laboratoryModel');
const userModel = require('../models/userModel');
const { ApiError } = require('../utils/apiResponse');

async function listPatients(filters) {
  return patientModel.findAll(filters);
}

async function getPatientDetails(id) {
  const patient = await patientModel.findById(id);
  if (!patient || !patient.is_active) {
    throw new ApiError(404, 'Patient not found.');
  }

  const [medicalRecords, appointments, labTests, documents, admissions] = await Promise.all([
    medicalRecordModel.findAll({ patientId: id }),
    appointmentModel.findAll({ patientId: id }),
    laboratoryModel.findAll({ patientId: id }),
    patientModel.getDocuments(id),
    patientModel.getAdmissions(id),
  ]);

  return {
    ...patient,
    medical_records: medicalRecords,
    appointments,
    laboratory_tests: labTests,
    documents,
    admissions,
  };
}

async function createPatient(data, userId, ipAddress) {
  const patient = await patientModel.create(data, userId);
  await userModel.logAudit({
    userId,
    action: 'CREATE_PATIENT',
    entityType: 'patients',
    entityId: patient.id,
    details: { patient_code: patient.patient_code },
    ipAddress,
  });
  return patient;
}

async function updatePatient(id, data, userId, ipAddress) {
  const existing = await patientModel.findById(id);
  if (!existing || !existing.is_active) {
    throw new ApiError(404, 'Patient not found.');
  }
  const updated = await patientModel.update(id, data);
  await userModel.logAudit({
    userId,
    action: 'UPDATE_PATIENT',
    entityType: 'patients',
    entityId: id,
    ipAddress,
  });
  return updated;
}

async function deletePatient(id, userId, ipAddress) {
  const existing = await patientModel.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Patient not found.');
  }
  await patientModel.softDelete(id);
  await userModel.logAudit({
    userId,
    action: 'DELETE_PATIENT',
    entityType: 'patients',
    entityId: id,
    ipAddress,
  });
  return true;
}

async function addPatientDocument(patientId, data, userId) {
  const existing = await patientModel.findById(patientId);
  if (!existing) {
    throw new ApiError(404, 'Patient not found.');
  }
  if (!data.title || !data.file_name || !data.file_url) {
    throw new ApiError(400, 'Document title, file name, and file URL are required.');
  }
  return patientModel.addDocument(patientId, data, userId);
}

module.exports = {
  listPatients,
  getPatientDetails,
  createPatient,
  updatePatient,
  deletePatient,
  addPatientDocument,
};
