const medicineModel = require('../models/medicineModel');
const { ApiError, successResponse } = require('../utils/apiResponse');

async function getMedicines(req, res) {
  const medicines = await medicineModel.findAll({
    search: req.query.search || '',
    category: req.query.category || '',
    alert: req.query.alert || '',
  });
  return successResponse(res, { data: medicines, meta: { count: medicines.length } });
}

async function createMedicine(req, res) {
  const { name, category, batch_number, expiry_date } = req.body;
  if (!name || !category || !batch_number || !expiry_date) {
    throw new ApiError(400, 'Name, category, batch number, and expiry date are required.');
  }
  const medicine = await medicineModel.create(req.body);
  return successResponse(res, {
    statusCode: 201,
    message: 'Medicine added to inventory',
    data: medicine,
  });
}

async function updateMedicine(req, res) {
  const existing = await medicineModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Medicine not found.');
  const updated = await medicineModel.update(req.params.id, req.body);
  return successResponse(res, { message: 'Medicine updated', data: updated });
}

async function adjustStock(req, res) {
  const { movement_type, quantity } = req.body;
  if (!['IN', 'OUT', 'ADJUSTMENT', 'EXPIRED'].includes(movement_type)) {
    throw new ApiError(400, 'Valid movement_type is required (IN, OUT, ADJUSTMENT, EXPIRED).');
  }
  if (!quantity || Number(quantity) <= 0) {
    throw new ApiError(400, 'Quantity must be greater than zero.');
  }
  const existing = await medicineModel.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Medicine not found.');

  const updated = await medicineModel.adjustStock(req.params.id, req.body, req.user.id);
  return successResponse(res, { message: 'Stock updated successfully', data: updated });
}

async function getStockMovements(req, res) {
  const movements = await medicineModel.getStockMovements(req.query.limit || 50);
  return successResponse(res, { data: movements });
}

async function dispense(req, res) {
  const { patient_id, medicine_id, quantity_dispensed } = req.body;
  if (!patient_id || !medicine_id || !quantity_dispensed) {
    throw new ApiError(400, 'Patient, medicine, and quantity are required.');
  }
  const result = await medicineModel.dispensePrescription(req.body, req.user.id);
  if (!result) throw new ApiError(404, 'Medicine not found.');
  return successResponse(res, {
    statusCode: 201,
    message: 'Prescription dispensed successfully',
    data: result,
  });
}

module.exports = {
  getMedicines,
  createMedicine,
  updateMedicine,
  adjustStock,
  getStockMovements,
  dispense,
};
