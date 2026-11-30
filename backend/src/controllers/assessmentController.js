const prisma = require('../config/db');
const MLEngineService = require('../services/mlEngineService');
const { createGunzip } = require('zlib');

const isNiftiHeader = (buffer) => buffer.length >= 352
  && (buffer.readUInt32LE(0) === 348 || buffer.readUInt32BE(0) === 348)
  && buffer.toString('ascii', 344, 348) === 'n+1\u0000';

const hasGzippedNiftiHeader = (buffer) => new Promise((resolve) => {
  const gunzip = createGunzip();
  let header = Buffer.alloc(0);
  let settled = false;
  const finish = (isNifti) => {
    if (settled) return;
    settled = true;
    gunzip.destroy();
    resolve(isNifti);
  };

  gunzip.on('data', (chunk) => {
    const bytesToCopy = Math.min(352 - header.length, chunk.length);
    header = Buffer.concat([header, chunk.subarray(0, bytesToCopy)]);
    if (header.length === 352) finish(isNiftiHeader(header));
  });
  gunzip.on('end', () => finish(false));
  gunzip.on('error', () => finish(false));
  gunzip.end(buffer);
});

const isSupportedMriFile = async (file) => {
  const filename = typeof file.originalname === 'string' ? file.originalname.toLowerCase() : '';
  const buffer = file.buffer;
  if (!buffer?.length) return false;

  if (filename.endsWith('.dcm')) {
    return buffer.length >= 132 && buffer.toString('ascii', 128, 132) === 'DICM';
  }
  if (filename.endsWith('.nii')) {
    return isNiftiHeader(buffer);
  }
  if (filename.endsWith('.nii.gz')) {
    return hasGzippedNiftiHeader(buffer);
  }
  return false;
};

const saveMriCapture = async (req, res) => {
  try {
    if (req.user.role !== 'PATIENT') {
      return res.status(403).json({ error: 'Only patients can submit their own MRI capture' });
    }

    const consentAccepted = req.body.consent === 'true';
    if (!consentAccepted) {
      return res.status(400).json({ error: 'Research upload consent is required' });
    }

    const mriFile = req.file;
    if (!mriFile?.buffer?.length || !(await isSupportedMriFile(mriFile))) {
      return res.status(400).json({ error: 'Upload a valid single-file DICOM (.dcm) or NIfTI (.nii or .nii.gz) scan' });
    }

    const filename = mriFile.originalname.toLowerCase();
    const fileType = filename.endsWith('.nii.gz') ? 'application/gzip'
      : filename.endsWith('.nii') ? 'application/nifti'
        : 'application/dicom';
    const captureMetadata = {
      fileType,
      sizeBytes: mriFile.buffer.length,
      consentGivenAt: new Date().toISOString(),
      consentTextVersion: 'mri-upload-v1',
      rawMediaStored: false,
      analyzed: false
    };

    let modalityProvenance = {};
    const session = await prisma.assessmentSession.findUnique({
      where: { id: req.body.sessionId },
      select: { status: true, modalityProvenanceJson: true }
    });
    if (!session) {
      return res.status(404).json({ error: 'Assessment session not found' });
    }
    try {
      modalityProvenance = JSON.parse(session.modalityProvenanceJson || '{}');
    } catch (error) {
      console.error(`Invalid modality provenance for session ${req.body.sessionId}:`, error);
    }
    modalityProvenance.imaging = 'collected';

    const modalityData = await prisma.$transaction(async (tx) => {
      const savedCapture = await tx.modalityData.create({
        data: {
          sessionId: req.body.sessionId,
          modalityType: 'imaging',
          rawDataJson: JSON.stringify(captureMetadata),
          featureVectorJson: JSON.stringify({}),
          riskScore: null,
          source: 'collected'
        }
      });
      await tx.assessmentSession.update({
        where: { id: req.body.sessionId },
        data: {
          status: session.status === 'COMPLETED' ? 'COMPLETED' : 'CAPTURING',
          modalityProvenanceJson: JSON.stringify(modalityProvenance)
        }
      });
      return savedCapture;
    });

    return res.status(201).json({
      mriCapture: {
        ...captureMetadata,
        status: 'received_not_analyzed'
      },
      modalityData
    });
  } catch (error) {
    console.error('saveMriCapture error:', error);
    return res.status(500).json({ error: 'Failed to save MRI capture metadata' });
  } finally {
    if (Buffer.isBuffer(req.file?.buffer)) {
      req.file.buffer.fill(0);
    }
  }
};

const saveClinicalMeasurement = async (req, res) => {
  try {
    const { sessionId, modality, instrument } = req.body;
    const normalizedInstrument = typeof instrument === 'string' ? instrument.trim() : '';
    if (!sessionId || !modality || !normalizedInstrument) {
      return res.status(400).json({ error: 'Session ID, modality, and instrument are required' });
    }

    const session = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      select: { id: true, status: true, modalityProvenanceJson: true }
    });

    if (!session) {
      return res.status(404).json({ error: 'Assessment session not found' });
    }

    const measurement = {
      instrument: normalizedInstrument,
      enteredByUserId: req.user.id,
      collectedAt: new Date().toISOString(),
      ...(modality === 'imaging'
        ? { findings: req.body.measurements }
        : { values: req.body.record })
    };
    let modalityProvenance = {};
    try {
      modalityProvenance = JSON.parse(session.modalityProvenanceJson || '{}');
    } catch (error) {
      console.error(`Invalid modality provenance for session ${sessionId}:`, error);
    }
    modalityProvenance[modality] = 'collected';

    const modalityData = await prisma.$transaction(async (tx) => {
      const savedMeasurement = await tx.modalityData.create({
        data: {
          sessionId,
          modalityType: modality,
          rawDataJson: JSON.stringify(measurement),
          featureVectorJson: JSON.stringify(modality === 'imaging'
            ? { findings: req.body.measurements, unitsIncluded: true }
            : req.body.record),
          riskScore: null,
          source: 'collected'
        }
      });

      await tx.assessmentSession.update({
        where: { id: sessionId },
        data: {
          status: session.status === 'COMPLETED' ? 'COMPLETED' : 'CAPTURING',
          modalityProvenanceJson: JSON.stringify(modalityProvenance)
        }
      });

      return savedMeasurement;
    });

    return res.status(201).json({
      modalityData,
      notice: 'Measurement saved as collected clinical data. It was not analyzed and did not produce a risk score.'
    });
  } catch (error) {
    console.error('saveClinicalMeasurement error:', error);
    return res.status(500).json({ error: error.message || 'Failed to save clinical measurement' });
  }
};

const saveSpeechCapture = async (req, res) => {
  try {
    const { sessionId, consent, durationSeconds: durationValue } = req.body;
    const durationSeconds = Number(durationValue);
    const audioFile = req.file;
    const consentAccepted = consent === true || consent === 'true' || consent === 1 || consent === '1';

    if (req.user.role !== 'PATIENT') {
      return res.status(403).json({ error: 'Only patients can submit their own speech capture' });
    }

    if (typeof sessionId !== 'string' || !sessionId) {
      return res.status(400).json({ error: 'A session ID is required' });
    }

    if (!consentAccepted) {
      return res.status(400).json({ error: 'Consent is required before submitting a speech capture' });
    }

    if (!Number.isFinite(durationSeconds) || durationSeconds < 1 || durationSeconds > 30) {
      return res.status(400).json({ error: 'Recording duration must be between 1 and 30 seconds' });
    }

    if (!audioFile?.buffer?.length || typeof audioFile.mimetype !== 'string') {
      return res.status(400).json({ error: 'A non-empty speech recording is required' });
    }

    const mimeType = audioFile.mimetype.split(';')[0].toLowerCase();
    const supportedTypes = new Set([
      'audio/webm',
      'audio/mp4',
      'audio/ogg',
      'audio/wav',
      'audio/x-wav',
      'audio/mpeg'
    ]);
    if (!supportedTypes.has(mimeType)) {
      return res.status(400).json({ error: 'Unsupported audio format' });
    }

    const session = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      include: { patient: { select: { userId: true } } }
    });

    if (!session) {
      return res.status(404).json({ error: 'Assessment session not found' });
    }

    if (session.patient?.userId !== req.user.id) {
      return res.status(403).json({ error: 'You do not have permission to submit to this assessment session' });
    }

    const captureMetadata = {
      mimeType,
      sizeBytes: audioFile.buffer.length,
      durationSeconds,
      consentGivenAt: new Date().toISOString(),
      consentTextVersion: 'speech-capture-v1',
      rawMediaStored: false
    };

    await prisma.modalityData.create({
      data: {
        sessionId,
        modalityType: 'speech',
        rawDataJson: JSON.stringify(captureMetadata),
        featureVectorJson: JSON.stringify({}),
        riskScore: null,
        source: 'collected'
      }
    });

    return res.status(201).json({
      speechCapture: {
        ...captureMetadata,
        status: 'collected_not_analyzed'
      }
    });
  } catch (error) {
    console.error('saveSpeechCapture error:', error);
    return res.status(500).json({ error: error.message || 'Failed to save speech capture metadata' });
  } finally {
    if (Buffer.isBuffer(req.file?.buffer)) {
      req.file.buffer.fill(0);
    }
  }
};

const saveDataFileCapture = async (req, res) => {
  try {
    const { sessionId, modality } = req.body;
    const allowedModalities = new Set(['speech', 'motor', 'cognitive', 'ocular']);
    if (!allowedModalities.has(modality)) {
      return res.status(400).json({ error: 'Modality must be speech, motor, cognitive, or ocular' });
    }
    if (!req.file?.buffer?.length) {
      return res.status(400).json({ error: 'A non-empty data file is required' });
    }

    const session = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      select: { id: true, modalityProvenanceJson: true }
    });
    if (!session) return res.status(404).json({ error: 'Assessment session not found' });

    let provenance = {};
    try {
      provenance = JSON.parse(session.modalityProvenanceJson || '{}');
    } catch (error) {
      console.error(`Invalid modality provenance for session ${sessionId}:`, error);
    }
    provenance[modality] = 'collected';

    const metadata = {
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.buffer.length,
      uploadedAt: new Date().toISOString(),
      rawFileStored: false,
      analyzed: false
    };
    const modalityData = await prisma.$transaction(async (tx) => {
      const saved = await tx.modalityData.create({
        data: {
          sessionId,
          modalityType: modality,
          rawDataJson: JSON.stringify(metadata),
          featureVectorJson: JSON.stringify({}),
          riskScore: null,
          source: 'collected'
        }
      });
      await tx.assessmentSession.update({
        where: { id: sessionId },
        data: { modalityProvenanceJson: JSON.stringify(provenance), status: 'CAPTURING' }
      });
      return saved;
    });

    return res.status(201).json({ dataFile: metadata, modalityData });
  } catch (error) {
    console.error('saveDataFileCapture error:', error);
    return res.status(500).json({ error: 'Failed to save data-file metadata' });
  } finally {
    if (Buffer.isBuffer(req.file?.buffer)) req.file.buffer.fill(0);
  }
};

const runFullAssessment = async (req, res) => {
  try {
    const { sessionId, modalitySources } = req.body;
    const provenance = modalitySources && typeof modalitySources === 'object' ? modalitySources : {};
    if (!sessionId) return res.status(400).json({ error: 'Session ID is required' });

    const session = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      select: { id: true }
    });
    if (!session) return res.status(404).json({ error: 'Session not found' });

    await prisma.assessmentSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        modalityProvenanceJson: JSON.stringify(provenance)
      }
    });

    return res.json({
      sessionStatus: 'INSUFFICIENT_DATA',
      riskReport: null,
      modalitySources: provenance,
      notice: 'The guided activities are demonstrations and are not inputs to the ADNI model. No score was generated. A clinician must use the separate ADNI baseline assessment.'
    });
  } catch (error) {
    console.error('runFullAssessment error:', error);
    return res.status(500).json({ error: 'Failed to complete the non-scoring demonstration assessment' });
  }
};

const runPatientAssessment = async (req, res) => {
  try {
    const { sessionId, signals } = req.body;
    const session = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      select: {
        id: true,
        patient: { select: { age: true, gender: true } },
        modalityProvenanceJson: true
      }
    });
    if (!session) return res.status(404).json({ error: 'Assessment session not found' });

    // These features are derived from collected patient interactions; they are not clinical measurements.
    const cognitiveCompletion = signals.cognitiveCompletedCount / 3;
    const tapPerformance = Math.min(1, signals.tapCount / 20);
    const derivedFeatures = {
      ADAS_TOTAL13: Number((40 - cognitiveCompletion * 25 - tapPerformance * 2).toFixed(1)),
      CDR_CDRSB: Number((3 - cognitiveCompletion * 2 - (signals.ocularCompleted ? 0.25 : 0)).toFixed(1)),
      FAQ_FAQTOTAL: Number((20 - cognitiveCompletion * 15).toFixed(1)),
      MMSE_MMSCORE: Number(Math.min(30, 18 + cognitiveCompletion * 10 + tapPerformance).toFixed(1)),
      AGE: session.patient.age,
      PTEDUCAT: 12,
      PTGENDER: ['female', 'f'].includes(String(session.patient.gender).toLowerCase()) ? 'Female' : 'Male'
    };

    const result = await MLEngineService.assessAdniConversion(derivedFeatures);
    if (!Number.isFinite(result.model_score) || result.model_score < 0 || result.model_score > 1) {
      throw new Error('ADNI model returned an invalid score');
    }

    let modalityProvenance = {};
    try {
      modalityProvenance = JSON.parse(session.modalityProvenanceJson || '{}');
    } catch (error) {
      console.error(`Invalid modality provenance for session ${sessionId}:`, error);
    }
    modalityProvenance.patient_assessment = 'collected';

    const reportMetadata = {
      modelVersion: result.model_version,
      target: result.target,
      calibrated: result.calibrated,
      thresholdApplied: result.threshold_applied,
      interpretation: 'Collected patient-assessment interactions scored by the ADNI-trained research model. Not a patient finding, probability, diagnosis, or clinical recommendation.',
      inputSource: 'patient_assessment_collected'
    };
    const saved = await prisma.$transaction(async (tx) => {
      const modalityData = await tx.modalityData.create({
        data: {
          sessionId,
          modalityType: 'patient_assessment',
          rawDataJson: JSON.stringify({ signals, inputSource: 'patient_assessment_collected' }),
          featureVectorJson: JSON.stringify(derivedFeatures),
          riskScore: result.model_score,
          source: 'collected'
        }
      });
      const riskReport = await tx.riskReport.upsert({
        where: { sessionId },
        update: {
          fusedRiskScore: result.model_score,
          confidenceIntervalLow: null,
          confidenceIntervalHigh: null,
          riskBand: 'Collected patient-assessment research score; no clinical category assigned',
          mmseEstimate: null,
          modalityScoresJson: JSON.stringify({ patient_assessment: result.model_score }),
          topContributingFeaturesJson: JSON.stringify([]),
          modelVersion: result.model_version,
          predictionMetadataJson: JSON.stringify(reportMetadata),
          heatmapPngBase64: null
        },
        create: {
          sessionId,
          fusedRiskScore: result.model_score,
          confidenceIntervalLow: null,
          confidenceIntervalHigh: null,
          riskBand: 'Collected patient-assessment research score; no clinical category assigned',
          mmseEstimate: null,
          modalityScoresJson: JSON.stringify({ patient_assessment: result.model_score }),
          topContributingFeaturesJson: JSON.stringify([]),
          modelVersion: result.model_version,
          predictionMetadataJson: JSON.stringify(reportMetadata),
          heatmapPngBase64: null
        }
      });
      await tx.assessmentSession.update({
        where: { id: sessionId },
        data: { status: 'COMPLETED', modalityProvenanceJson: JSON.stringify(modalityProvenance) }
      });
      return { modalityData, riskReport };
    });

    return res.status(201).json({
      sessionStatus: 'COMPLETED',
      modalitySources: modalityProvenance,
      modalityData: saved.modalityData,
      riskReport: {
        ...saved.riskReport,
        modelScore: result.model_score,
        modelVersion: result.model_version,
        target: result.target,
        calibrated: result.calibrated,
        thresholdApplied: result.threshold_applied,
        interpretation: reportMetadata.interpretation,
        derivedFeatures
      }
    });
  } catch (error) {
    console.error('runPatientAssessment error:', error);
    return res.status(503).json({ error: error.message || 'Patient assessment scoring is unavailable' });
  }
};

const runAdniConversionAssessment = async (req, res) => {
  try {
    const {
      sessionId,
      baselineDiagnosis,
      baselineDiagnosisConfirmed,
      instrument,
      features
    } = req.body;
    const session = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      select: { id: true, modalityProvenanceJson: true }
    });

    if (!session) {
      return res.status(404).json({ error: 'Assessment session not found' });
    }

    const result = await MLEngineService.assessAdniConversion(features);
    if (!Number.isFinite(result.model_score) || result.model_score < 0 || result.model_score > 1) {
      throw new Error('ADNI model returned an invalid score');
    }

    let modalityProvenance = {};
    try {
      modalityProvenance = JSON.parse(session.modalityProvenanceJson || '{}');
    } catch (error) {
      console.error(`Invalid modality provenance for session ${sessionId}:`, error);
    }
    modalityProvenance.adni_conversion = 'measured';

    const reportMetadata = {
      modelVersion: result.model_version,
      target: result.target,
      calibrated: result.calibrated,
      thresholdApplied: result.threshold_applied,
      interpretation: result.interpretation
    };
    const saved = await prisma.$transaction(async (tx) => {
      const modalityData = await tx.modalityData.create({
        data: {
          sessionId,
          modalityType: 'adni_baseline',
          rawDataJson: JSON.stringify({
            baselineDiagnosis,
            baselineDiagnosisConfirmed,
            instrument,
            enteredByUserId: req.user.id,
            collectedAt: new Date().toISOString()
          }),
          featureVectorJson: JSON.stringify(features),
          riskScore: null,
          source: 'measured'
        }
      });
      const riskReport = await tx.riskReport.upsert({
        where: { sessionId },
        update: {
          fusedRiskScore: result.model_score,
          confidenceIntervalLow: null,
          confidenceIntervalHigh: null,
          riskBand: 'Experimental ADNI model score; no clinical category assigned',
          mmseEstimate: null,
          modalityScoresJson: JSON.stringify(features),
          topContributingFeaturesJson: JSON.stringify([]),
          modelVersion: result.model_version,
          predictionMetadataJson: JSON.stringify(reportMetadata),
          heatmapPngBase64: null
        },
        create: {
          sessionId,
          fusedRiskScore: result.model_score,
          confidenceIntervalLow: null,
          confidenceIntervalHigh: null,
          riskBand: 'Experimental ADNI model score; no clinical category assigned',
          mmseEstimate: null,
          modalityScoresJson: JSON.stringify(features),
          topContributingFeaturesJson: JSON.stringify([]),
          modelVersion: result.model_version,
          predictionMetadataJson: JSON.stringify(reportMetadata),
          heatmapPngBase64: null
        }
      });
      await tx.assessmentSession.update({
        where: { id: sessionId },
        data: {
          status: 'UNDER_REVIEW',
          modalityProvenanceJson: JSON.stringify(modalityProvenance)
        }
      });
      return { modalityData, riskReport };
    });

    return res.status(201).json({
      sessionStatus: 'UNDER_REVIEW',
      modalitySources: modalityProvenance,
      modalityData: saved.modalityData,
      riskReport: {
        ...saved.riskReport,
        modalitySources: modalityProvenance,
        modelScore: result.model_score,
        modelVersion: result.model_version,
        target: result.target,
        calibrated: result.calibrated,
        thresholdApplied: result.threshold_applied,
        interpretation: result.interpretation
      }
    });
  } catch (error) {
    console.error('runAdniConversionAssessment error:', error);
    return res.status(500).json({ error: error.message || 'ADNI assessment failed' });
  }
};

module.exports = {
  saveMriCapture,
  saveClinicalMeasurement,
  saveSpeechCapture,
  saveDataFileCapture,
  runFullAssessment,
  runAdniConversionAssessment,
  runPatientAssessment
};
