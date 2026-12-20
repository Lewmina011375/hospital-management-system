const billingModel = require('../models/billingModel');
const userModel = require('../models/userModel');
const { ApiError } = require('../utils/apiResponse');

async function listBills(filters) {
  return billingModel.findAllBills(filters);
}

async function getBillById(id) {
  const bill = await billingModel.findBillById(id);
  if (!bill) {
    throw new ApiError(404, 'Invoice not found.');
  }
  return bill;
}

async function createBill(data, userId, ipAddress) {
  if (!data.patient_id) {
    throw new ApiError(400, 'Patient is required.');
  }
  if (!Array.isArray(data.items) || data.items.length === 0) {
    throw new ApiError(400, 'At least one billing line item is required.');
  }
  const bill = await billingModel.createBill(data, userId);
  await userModel.logAudit({
    userId,
    action: 'CREATE_BILL',
    entityType: 'bills',
    entityId: bill.id,
    details: { invoice_number: bill.invoice_number, total_amount: bill.total_amount },
    ipAddress,
  });
  return bill;
}

async function recordPayment(billId, data, userId, ipAddress) {
  const amount = Number(data.amount);
  if (!amount || amount <= 0) {
    throw new ApiError(400, 'Payment amount must be greater than zero.');
  }
  const bill = await billingModel.recordPayment(billId, data, userId);
  if (!bill) {
    throw new ApiError(404, 'Invoice not found.');
  }
  await userModel.logAudit({
    userId,
    action: 'RECORD_PAYMENT',
    entityType: 'bills',
    entityId: billId,
    details: { amount, payment_method: data.payment_method },
    ipAddress,
  });
  return bill;
}

async function listPayments() {
  return billingModel.findAllPayments();
}

module.exports = {
  listBills,
  getBillById,
  createBill,
  recordPayment,
  listPayments,
};
