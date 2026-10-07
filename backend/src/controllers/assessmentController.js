const prisma = require('../config/db');
const MLEngineService = require('../services/mlEngineService');

// Helper generator for default MRI grid if raw image array is omitted
const generateSampleMRIGrid = (isAtRisk = false) => {
  const size = 32;
  const grid = [];
  const cx = size / 2;
  const cy = size / 2;
  const radius = 12;

  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) {
      const dist = Math.sqrt((r - cx) ** 2 + (c - cy) ** 2);
      if (dist < radius) {
        let val = Math.random() * 0.3 + 0.5; // brain matter
        if (isAtRisk && r > cx - 5 && r < cx + 5 && c > cy - 5 && c < cy + 5) {
          val -= 0.35; // simulated ventricle enlargement / atrophy
        }
        row.push(Math.max(0, val));
      } else {
        row.push(Math.random() * 0.05); // background
      }
    }
    grid.push(row);
  }
  return grid;
};

const submitBiomarker = async (req, res) => {
  try {
    const { sessionId, modality, record } = req.body;

    if (!sessionId || !modality || !record) {
      return res.status(400).json({ error: 'sessionId, modality, and record payload are required' });
    }

    if (!['speech', 'motor', 'cognitive'].includes(modality)) {
      return res.status(400).json({ error: 'Modality must be one of: speech, motor, cognitive' });
    }

    // Analyze via ML Engine
    const mlResult = await MLEngineService.analyzeBiomarker(modality, record);

    // Save modality data
    const modalityData = await prisma.modalityData.create({
      data: {
        sessionId,
        modalityType: modality,
        rawDataJson: JSON.stringify(record),
        featureVectorJson: JSON.stringify(record),
        riskScore: mlResult.risk_score
      }
    });

    // Update session status to CAPTURING
    await prisma.assessmentSession.update({
      where: { id: sessionId },
      data: { status: 'CAPTURING' }
    });

    return res.status(201).json({
      modalityData,
      analysis: mlResult
    });
  } catch (error) {
    console.error('submitBiomarker error:', error);
    return res.status(500).json({ error: error.message || 'Failed to submit biomarker data' });
  }
};

const submitImaging = async (req, res) => {
  try {
    const { sessionId, image, isAtRiskPreset } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    const imageMatrix = image || generateSampleMRIGrid(isAtRiskPreset === true);

    // Run ML analysis and heatmap generation in parallel
    const [mlResult, heatmapResult] = await Promise.all([
      MLEngineService.analyzeImaging(imageMatrix),
      MLEngineService.generateHeatmap(imageMatrix)
    ]);

    // Save imaging modality record
    const modalityData = await prisma.modalityData.create({
      data: {
        sessionId,
        modalityType: 'imaging',
        rawDataJson: JSON.stringify({ matrixShape: [imageMatrix.length, imageMatrix[0]?.length] }),
        featureVectorJson: JSON.stringify({ preset: isAtRiskPreset ? 'at_risk' : 'standard' }),
        riskScore: mlResult.risk_score
      }
    });

    // Update session status to PROCESSING
    await prisma.assessmentSession.update({
      where: { id: sessionId },
      data: { status: 'PROCESSING' }
    });

    return res.status(201).json({
      modalityData,
      analysis: mlResult,
      heatmapPngBase64: heatmapResult.heatmap_png_base64
    });
  } catch (error) {
    console.error('submitImaging error:', error);
    return res.status(500).json({ error: error.message || 'Failed to submit imaging scan' });
  }
};

const runFullAssessment = async (req, res) => {
  try {
    const { sessionId, imaging, speech, motor, cognitive } = req.body;

    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required' });
    }

    const session = await prisma.assessmentSession.findUnique({
      where: { id: sessionId },
      include: { modalityData: true }
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Build payload for Python ML /assess/full
    const mlPayload = {};

    // Check provided fields or pull from saved ModalityData
    if (imaging) {
      mlPayload.imaging = imaging;
    } else {
      const savedImg = session.modalityData.find(m => m.modalityType === 'imaging');
      if (savedImg) {
        mlPayload.imaging = generateSampleMRIGrid(savedImg.riskScore > 0.5);
      }
    }

    for (const modality of ['speech', 'motor', 'cognitive']) {
      if (req.body[modality]) {
        mlPayload[modality] = req.body[modality];
      } else {
        const savedBio = session.modalityData.find(m => m.modalityType === modality);
        if (savedBio) {
          try {
            mlPayload[modality] = JSON.parse(savedBio.featureVectorJson);
          } catch (e) {}
        }
      }
    }

    if (Object.keys(mlPayload).length === 0) {
      return res.status(400).json({ error: 'At least one modality payload (imaging, speech, motor, or cognitive) must be provided' });
    }

    // Call ML Engine /assess/full
    const reportResult = await MLEngineService.assessFull(mlPayload);

    // Generate MRI heatmap if imaging was included
    let heatmapBase64 = null;
    if (mlPayload.imaging) {
      try {
        const heatResult = await MLEngineService.generateHeatmap(mlPayload.imaging);
        heatmapBase64 = heatResult.heatmap_png_base64;
      } catch (err) {
        console.warn('Could not generate heatmap:', err.message);
      }
    }

    // Upsert RiskReport
    const riskReport = await prisma.riskReport.upsert({
      where: { sessionId },
      update: {
        fusedRiskScore: reportResult.fused_risk_score,
        confidenceIntervalLow: reportResult.confidence_interval[0],
        confidenceIntervalHigh: reportResult.confidence_interval[1],
        riskBand: reportResult.risk_band,
        mmseEstimate: reportResult.clinical_scale_mapping?.mmse_equivalent || null,
        modalityScoresJson: JSON.stringify(reportResult.per_modality_scores || {}),
        topContributingFeaturesJson: JSON.stringify(reportResult.top_contributing_features || {}),
        heatmapPngBase64: heatmapBase64 || undefined
      },
      create: {
        sessionId,
        fusedRiskScore: reportResult.fused_risk_score,
        confidenceIntervalLow: reportResult.confidence_interval[0],
        confidenceIntervalHigh: reportResult.confidence_interval[1],
        riskBand: reportResult.risk_band,
        mmseEstimate: reportResult.clinical_scale_mapping?.mmse_equivalent || null,
        modalityScoresJson: JSON.stringify(reportResult.per_modality_scores || {}),
        topContributingFeaturesJson: JSON.stringify(reportResult.top_contributing_features || {}),
        heatmapPngBase64: heatmapBase64
      }
    });

    // Advance state machine to UNDER_REVIEW
    await prisma.assessmentSession.update({
      where: { id: sessionId },
      data: { status: 'UNDER_REVIEW' }
    });

    return res.json({
      sessionStatus: 'UNDER_REVIEW',
      riskReport: {
        ...riskReport,
        modalityScores: reportResult.per_modality_scores,
        topContributingFeatures: reportResult.top_contributing_features,
        clinicalMapping: reportResult.clinical_scale_mapping
      }
    });
  } catch (error) {
    console.error('runFullAssessment error:', error);
    return res.status(500).json({ error: error.message || 'Failed to execute multi-modal risk engine' });
  }
};

module.exports = {
  submitBiomarker,
  submitImaging,
  runFullAssessment
};
