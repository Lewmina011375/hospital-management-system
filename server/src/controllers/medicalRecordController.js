const medicalRecordModel = require('../models/medicalRecordModel');
const { ApiError, successResponse } = require('../utils/apiResponse');

async function getMedicalRecords(req, res) {
  const records = await medicalRecordModel.findAll({
    patientId: req.query.patient_id || '',
    doctorId: req.query.doctor_id || '',
    search: req.query.search || '',
  });
  return successResponse(res, { data: records, meta: { count: records.length } });
}

async function getMedicalRecordById(req, res) {
  const record = await medicalRecordModel.findById(req.params.id);
  if (!record) throw new ApiError(404, 'Medical record not found.');
  return successResponse(res, { data: record });
}

async function createMedicalRecord(req, res) {
  const { patient_id, doctor_id, chief_complaint, diagnosis } = req.body;
  if (!patient_id || !doctor_id || !chief_complaint || !diagnosis) {
    throw new ApiError(400, 'Patient, doctor, chief complaint, and diagnosis are required.');
  }
  const record = await medicalRecordModel.create(req.body);
  return successResponse(res, {
    statusCode: 201,
    message: 'Medical record saved successfully',
    data: record,
  });
}

async function getPendingPrescriptions(req, res) {
  const prescriptions = await medicalRecordModel.getPendingPrescriptions();
  return successResponse(res, { data: prescriptions });
}

module.exports = {
  getMedicalRecords,
  getMedicalRecordById,
  createMedicalRecord,
  getPendingPrescriptions,
};
