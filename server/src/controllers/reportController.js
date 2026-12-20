const reportService = require('../services/reportService');
const { successResponse } = require('../utils/apiResponse');

async function getDashboard(req, res) {
  const summary = await reportService.getDashboardSummary();
  return successResponse(res, { data: summary });
}

async function getPatientReport(req, res) {
  const report = await reportService.getPatientReport();
  return successResponse(res, { data: report });
}

async function getAppointmentReport(req, res) {
  const report = await reportService.getAppointmentReport();
  return successResponse(res, { data: report });
}

async function getRevenueReport(req, res) {
  const report = await reportService.getRevenueReport();
  return successResponse(res, { data: report });
}

async function getPharmacyReport(req, res) {
  const report = await reportService.getPharmacyReport();
  return successResponse(res, { data: report });
}

async function getLaboratoryReport(req, res) {
  const report = await reportService.getLaboratoryReport();
  return successResponse(res, { data: report });
}

async function getStaffReport(req, res) {
  const report = await reportService.getStaffReport();
  return successResponse(res, { data: report });
}

module.exports = {
  getDashboard,
  getPatientReport,
  getAppointmentReport,
  getRevenueReport,
  getPharmacyReport,
  getLaboratoryReport,
  getStaffReport,
};
