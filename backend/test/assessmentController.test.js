jest.mock('../src/config/db', () => ({
  assessmentSession: {
    findUnique: jest.fn(),
    update: jest.fn()
  },
  $transaction: jest.fn(async (callback) => callback({
    assessmentSession: {
      findUnique: jest.fn(),
      update: jest.fn()
    },
    modalityData: {
      create: jest.fn()
    }
  })),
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
const { runFullAssessment } = require('../src/controllers/assessmentController');

describe('runFullAssessment provenance', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.assessmentSession.findUnique.mockResolvedValue({
      id: 'd9428888-122b-4f1a-9a5f-4e8f3f05a930',
      modalityData: []
    });
    prisma.assessmentSession.update.mockResolvedValue({});
  });

  it('does not send simulated input to ML and returns no score when none is measured', async () => {
    const body = {
      sessionId: 'd9428888-122b-4f1a-9a5f-4e8f3f05a930',
      speech: { jitter: 0.9 },
      modalitySources: {
        imaging: 'not_provided',
        speech: 'simulated',
        motor: 'not_provided',
        ocular: 'not_provided',
        cognitive: 'not_provided'
      }
    };
    const req = { body };
    const res = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis()
    };

    await runFullAssessment(req, res);

    expect(MLEngineService.assessAdniConversion).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      sessionStatus: 'INSUFFICIENT_DATA',
      riskReport: null,
      modalitySources: body.modalitySources
    }));
    expect(prisma.assessmentSession.update).toHaveBeenCalledWith({
      where: { id: body.sessionId },
      data: {
        status: 'COMPLETED',
        modalityProvenanceJson: JSON.stringify(body.modalitySources)
      }
    });
  });

  it('does not score measured legacy demo inputs with the ADNI model', async () => {
    const body = {
      sessionId: 'd9428888-122b-4f1a-9a5f-4e8f3f05a930',
      speech: {
        jitter: 0.4,
        shimmer: 0.3,
        pause_ratio: 0.2,
        pitch_var: 0.5,
        speech_rate: 3.2
      },
      motor: { stride_var: 0.1 },
      modalitySources: {
        imaging: 'not_provided',
        speech: 'measured',
        motor: 'simulated',
        ocular: 'not_provided',
        cognitive: 'not_provided'
      }
    };
    const req = { body };
    const res = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis()
    };

    await runFullAssessment(req, res);

    expect(MLEngineService.assessAdniConversion).not.toHaveBeenCalled();
    expect(prisma.riskReport.upsert).not.toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      sessionStatus: 'INSUFFICIENT_DATA',
      modalitySources: body.modalitySources
    }));
    expect(res.json.mock.calls[0][0].notice).toMatch(/demonstrations/i);
  });

  it('does not send collected speech media to the model and completes without a score', async () => {
    const body = {
      sessionId: 'd9428888-122b-4f1a-9a5f-4e8f3f05a930',
      modalitySources: {
        imaging: 'not_provided',
        speech: 'collected',
        motor: 'not_provided',
        ocular: 'not_provided',
        cognitive: 'not_provided'
      }
    };
    const req = { body };
    const res = {
      json: jest.fn().mockReturnThis(),
      status: jest.fn().mockReturnThis()
    };

    await runFullAssessment(req, res);

    expect(MLEngineService.assessAdniConversion).not.toHaveBeenCalled();
    expect(prisma.riskReport.upsert).not.toHaveBeenCalled();
    expect(prisma.assessmentSession.update).toHaveBeenCalledWith({
      where: { id: body.sessionId },
      data: {
        status: 'COMPLETED',
        modalityProvenanceJson: JSON.stringify(body.modalitySources)
      }
    });
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      sessionStatus: 'INSUFFICIENT_DATA',
      riskReport: null,
      modalitySources: body.modalitySources
    }));
  });
});
