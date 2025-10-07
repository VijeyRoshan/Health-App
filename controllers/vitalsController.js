const mongoose = require('mongoose');
const Vital = require('../models/Vital');
const { validateVitalInput } = require('../utils/validator');

// POST /api/vitals
async function createVital(req, res, next) {
  try {
    const { heartRate, bp, spo2 } = req.body;
    const { valid, errors } = validateVitalInput({ heartRate, bp, spo2 });
    if (!valid) {
      return res.status(400).json({ message: 'Invalid input', errors });
    }

    const vital = await Vital.create({ heartRate, bp, spo2 });
    return res.status(201).json(vital);
  } catch (err) {
    next(err);
  }
}

// GET /api/vitals
async function getAllVitals(req, res, next) {
  try {
    const vitals = await Vital.find().sort({ timestamp: -1 });
    return res.json(vitals);
  } catch (err) {
    next(err);
  }
}

// GET /api/vitals/latest
async function getLatestVital(req, res, next) {
  try {
    const vital = await Vital.findOne().sort({ timestamp: -1 });
    if (!vital) return res.status(404).json({ message: 'No vitals found' });
    return res.json(vital);
  } catch (err) {
    next(err);
  }
}

// GET /api/vitals/:id
async function getVitalById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid ID format' });
    }
    const vital = await Vital.findById(id);
    if (!vital) return res.status(404).json({ message: 'Vital not found' });
    return res.json(vital);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/vitals/:id
async function deleteVital(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid ID format' });
    }
    const deleted = await Vital.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Vital not found' });
    return res.json({ message: 'Vital deleted', id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createVital,
  getAllVitals,
  getLatestVital,
  getVitalById,
  deleteVital
};
