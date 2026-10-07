const express = require('express');
const {
  submitBiomarker,
  submitImaging,
  runFullAssessment
} = require('../controllers/assessmentController');
const { authenticateJWT } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateJWT);

router.post('/biomarker', submitBiomarker);
router.post('/imaging', submitImaging);
router.post('/full', runFullAssessment);

module.exports = router;
