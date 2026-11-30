jest.mock('../src/config/db', () => ({
  assessmentSession: {
    findUnique: jest.fn()
  },
  $transaction: jest.fn(),
  modalityData: {
    create: jest.fn()
  },
  riskReport: {
    upsert: jest.fn()
  }
}));

jest.mock('../src/services/mlEngineService', () => ({
  assessAdniConversion: jest.fn()
}));

const prisma = require('../src/config/db');
const MLEngineService = require('../src/services/mlEngineService');
const {
  runAdniConversionAssessment
} = require('../src/controllers/assessmentController');
const { validateAdniConversion } = require('../src/middleware/assessmentValidation');

const validBody = {
  sessionId: 'd9428888-122b-4f1a-9a5f-4e8f3f05a930',
  baselineDiagnosis: 'MCI',
  baselineDiagnosisConfirmed: true,
  instrument: 'Authorized baseline record',
  features: {
    ADAS_TOTAL13: 20,
    CDR_CDRSB: 4,
    FAQ_FAQTOTAL: 8,
    MMSE_MMSCORE: 24,
    AGE: 70,
    PTEDUCAT: 16,
    PTGENDER: 'Female'
  }
};

describe('ADNI conversion assessment', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requires clinician-confirmed baseline MCI and a cognitive score', () => {
    const req = { body: { ...validBody, baselineDiagnosisConfirmed: false } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    const next = jest.fn();

    validateAdniConversion(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it('rejects unsupported and out-of-range model features', () => {
    const req = {
      body: {
        ...validBody,
        features: { ...validBody.features, MMSE_MMSCORE: 31, jitter: 0.2 }
      }
    };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    const next = jest.fn();

    validateAdniConversion(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].details).toEqual(expect.arrayContaining([
      expect.objectContaining({ field: 'features.MMSE_MMSCORE' }),
      expect.objectContaining({ field: 'features.jitter' })
    ]));
    expect(next).not.toHaveBeenCalled();
  });

  it('saves and returns the ADNI score without a confidence interval or clinical category', async () => {
    prisma.assessmentSession.findUnique.mockResolvedValue({
      id: validBody.sessionId,
      modalityProvenanceJson: '{}'
    });
    const modalityData = { id: 'modality-id' };
    const riskReport = { id: 'report-id', fusedRiskScore: 0.35 };
    prisma.$transaction.mockImplementation(async (callback) => callback({
      modalityData: { create: jest.fn().mockResolvedValue(modalityData) },
      riskReport: { upsert: jest.fn().mockResolvedValue(riskReport) },
      assessmentSession: { update: jest.fn().mockResolvedValue({}) }
    }));
    MLEngineService.assessAdniConversion.mockResolvedValue({
      model_score: 0.35,
      model_version: 'adni-mci-conversion-24m-v1',
      target: 'Baseline MCI to AD dementia diagnosis within 730 days',
      calibrated: false,
      threshold_applied: false,
      interpretation: 'Experimental model score only.'
    });
    const req = { body: validBody, user: { id: 'clinician-id' } };
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    await runAdniConversionAssessment(req, res);

    expect(MLEngineService.assessAdniConversion).toHaveBeenCalledWith(validBody.features);
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      riskReport: expect.objectContaining({
        modelScore: 0.35,
        calibrated: false,
        thresholdApplied: false,
        interpretation: 'Experimental model score only.'
      })
    }));
  });
});
