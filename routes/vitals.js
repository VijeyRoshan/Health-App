const express = require('express');
const router = express.Router();
const {
  createVital,
  getAllVitals,
  getLatestVital,
  getVitalById,
  deleteVital
} = require('../controllers/vitalsController');

// Add new vitals
router.post('/', createVital);

// Get all vitals
router.get('/', getAllVitals);

// Get latest vitals
router.get('/latest', getLatestVital);

// Get specific vital by ID
router.get('/:id', getVitalById);

// Delete vital by ID
router.delete('/:id', deleteVital);

module.exports = router;
