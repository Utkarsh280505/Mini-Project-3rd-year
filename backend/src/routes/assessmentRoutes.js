const express = require('express');
const multer = require('multer');
const {
  saveSpeechCapture,
  saveDataFileCapture,
  saveMriCapture,
  saveClinicalMeasurement,
  runFullAssessment,
  runAdniConversionAssessment,
  runPatientAssessment
} = require('../controllers/assessmentController');
const { authenticateJWT, requireRole } = require('../middleware/authMiddleware');
const { authorizeSessionAccess } = require('../middleware/patientAccess');
const {
  validateFullAssessment,
  validateClinicalMeasurement,
  validateAdniConversion,
  validatePatientAssessment
} = require('../middleware/assessmentValidation');

const router = express.Router();
const speechCaptureUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }
}).single('audio');
const mriCaptureUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 64 * 1024 * 1024, files: 1 }
}).single('mri');
const dataFileUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }
}).single('dataFile');

const clearMriBufferAfterResponse = (req, res, next) => {
  res.once('finish', () => {
    if (Buffer.isBuffer(req.file?.buffer)) {
      req.file.buffer.fill(0);
    }
  });
  next();
};

router.use(authenticateJWT);

router.post('/mri-capture', requireRole('PATIENT'), (req, res, next) => {
  mriCaptureUpload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ error: 'MRI upload failed', details: error.message });
    }
    if (error) return next(error);
    next();
  });
}, clearMriBufferAfterResponse, authorizeSessionAccess((req) => req.body.sessionId), saveMriCapture);

router.post('/speech-capture', (req, res, next) => {
  speechCaptureUpload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ error: 'Speech recording upload failed', details: error.message });
    }
    if (error) return next(error);
    next();
  });
}, authorizeSessionAccess((req) => req.body.sessionId), saveSpeechCapture);

router.post('/data-file-capture', requireRole('PATIENT'), (req, res, next) => {
  dataFileUpload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      return res.status(status).json({ error: 'Data file upload failed', details: error.message });
    }
    if (error) return next(error);
    next();
  });
}, authorizeSessionAccess((req) => req.body.sessionId), saveDataFileCapture);

router.post(
  '/clinical-measurements',
  requireRole('CLINICIAN'),
  validateClinicalMeasurement,
  authorizeSessionAccess((req) => req.body.sessionId),
  saveClinicalMeasurement
);
router.post('/full', validateFullAssessment, authorizeSessionAccess((req) => req.body.sessionId), runFullAssessment);
router.post(
  '/patient-score',
  requireRole('PATIENT'),
  validatePatientAssessment,
  authorizeSessionAccess((req) => req.body.sessionId),
  runPatientAssessment
);
router.post(
  '/adni-conversion',
  requireRole('CLINICIAN'),
  validateAdniConversion,
  authorizeSessionAccess((req) => req.body.sessionId),
  runAdniConversionAssessment
);

module.exports = router;
