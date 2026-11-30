const express = require('express');
const rateLimit = require('express-rate-limit');
const { sendPatientSupportMessage } = require('../controllers/patientSupportController');

const router = express.Router();

router.post('/message', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  message: { error: 'Too many support questions. Please try again later.' }
}), sendPatientSupportMessage);

module.exports = router;