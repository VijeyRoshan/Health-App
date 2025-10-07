const express = require('express');
const router = express.Router();
const { createAlert } = require('../controllers/alertsController');

// POST /api/alerts
router.post('/', createAlert);

module.exports = router;
