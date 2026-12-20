const laboratoryModel = require('../models/laboratoryModel');
const { ApiError, successResponse } = require('../utils/apiResponse');

async function getLabTests(req, res) {
  const tests = await laboratoryModel.findAll({
    status: req.query.status || '',
    patientId: req.query.patient_id || '',
    search: req.query.search || '',
  });
  return successResponse(res, { data: tests, meta: { count: tests.length } });
}

async function getLabTestById(req, res) {
  const test = await laboratoryModel.findById(req.params.id);
  if (!test) throw new ApiError(404, 'Laboratory test not found.');
  return successResponse(res, { data: test });
}

async function createLabTest(req, res) {
  const { patient_id, doctor_id, test_name } = req.body;
  if (!patient_id || !doctor_id || !test_name) {
    throw new ApiError(400, 'Patient, doctor, and test name are required.');
  }
  const test = await laboratoryModel.create(req.body);
  return successResponse(res, {
    statusCode: 201,
    message: 'Laboratory test requested successfully',
    data: test,
  });
}

async function collectSample(req, res) {
  const existing = await laboratoryModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Laboratory test not found.');
  const updated = await laboratoryModel.collectSample(
    req.params.id,
    req.user.id,
    req.body.sample_type
  );
  return successResponse(res, { message: 'Sample collected', data: updated });
}

async function updateResult(req, res) {
  const existing = await laboratoryModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Laboratory test not found.');
  const updated = await laboratoryModel.updateResult(req.params.id, req.body, req.user.id);
  return successResponse(res, { message: 'Laboratory result saved', data: updated });
}

module.exports = {
  getLabTests,
  getLabTestById,
  createLabTest,
  collectSample,
  updateResult,
};
