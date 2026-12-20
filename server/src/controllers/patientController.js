const patientService = require('../services/patientService');
const { successResponse } = require('../utils/apiResponse');

async function getPatients(req, res) {
  const patients = await patientService.listPatients({
    search: req.query.search || '',
    patientType: req.query.patient_type || '',
    limit: req.query.limit || 100,
  });
  return successResponse(res, { data: patients, meta: { count: patients.length } });
}

async function getPatientById(req, res) {
  const patient = await patientService.getPatientDetails(req.params.id);
  return successResponse(res, { data: patient });
}

async function createPatient(req, res) {
  const patient = await patientService.createPatient(req.body, req.user.id, req.ip);
  return successResponse(res, {
    statusCode: 201,
    message: 'Patient registered successfully',
    data: patient,
  });
}

async function updatePatient(req, res) {
  const patient = await patientService.updatePatient(req.params.id, req.body, req.user.id, req.ip);
  return successResponse(res, { message: 'Patient updated successfully', data: patient });
}

async function deletePatient(req, res) {
  await patientService.deletePatient(req.params.id, req.user.id, req.ip);
  return successResponse(res, { message: 'Patient removed successfully' });
}

async function addDocument(req, res) {
  const doc = await patientService.addPatientDocument(req.params.id, req.body, req.user.id);
  return successResponse(res, {
    statusCode: 201,
    message: 'Document attached successfully',
    data: doc,
  });
}

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  addDocument,
};
