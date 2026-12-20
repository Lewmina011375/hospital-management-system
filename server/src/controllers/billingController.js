const billingService = require('../services/billingService');
const { successResponse } = require('../utils/apiResponse');

async function getBills(req, res) {
  const bills = await billingService.listBills({
    status: req.query.status || '',
    patientId: req.query.patient_id || '',
  });
  return successResponse(res, { data: bills, meta: { count: bills.length } });
}

async function getBillById(req, res) {
  const bill = await billingService.getBillById(req.params.id);
  return successResponse(res, { data: bill });
}

async function createBill(req, res) {
  const bill = await billingService.createBill(req.body, req.user.id, req.ip);
  return successResponse(res, {
    statusCode: 201,
    message: 'Invoice generated successfully',
    data: bill,
  });
}

async function recordPayment(req, res) {
  const bill = await billingService.recordPayment(req.params.id, req.body, req.user.id, req.ip);
  return successResponse(res, { message: 'Payment recorded successfully', data: bill });
}

async function getPayments(req, res) {
  const payments = await billingService.listPayments();
  return successResponse(res, { data: payments, meta: { count: payments.length } });
}

module.exports = {
  getBills,
  getBillById,
  createBill,
  recordPayment,
  getPayments,
};
