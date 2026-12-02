jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

const axios = require('axios');
const MLEngineService = require('../src/services/mlEngineService');

describe('ML engine authentication', () => {
  const originalToken = process.env.ML_ENGINE_TOKEN;

  beforeEach(() => {
    process.env.ML_ENGINE_TOKEN = 'test-token';
    jest.clearAllMocks();
  });

  afterAll(() => {
    if (originalToken === undefined) {
      delete process.env.ML_ENGINE_TOKEN;
    } else {
      process.env.ML_ENGINE_TOKEN = originalToken;
    }
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('sends bearer token with health requests', async () => {
    axios.get.mockResolvedValue({ data: { status: 'ok' } });

    await expect(MLEngineService.checkHealth()).resolves.toEqual({ status: 'ok' });

    expect(axios.get).toHaveBeenCalledWith(
      'http://localhost:5001/health',
      { headers: { Authorization: 'Bearer test-token' } }
    );
  });

  test('sends bearer token with assessment requests', async () => {
    axios.post.mockResolvedValue({ data: { model_score: 0.4 } });
    const features = { MMSE_MMSCORE: 25 };

    await expect(MLEngineService.assessAdniConversion(features))
      .resolves.toEqual({ model_score: 0.4 });

    expect(axios.post).toHaveBeenCalledWith(
      'http://localhost:5001/adni/assess',
      features,
      { headers: { Authorization: 'Bearer test-token' } }
    );
  });

  test('does not call the ML service when the token is missing', async () => {
    delete process.env.ML_ENGINE_TOKEN;
    jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(MLEngineService.checkHealth())
      .resolves.toMatchObject({ status: 'offline' });
    await expect(MLEngineService.assessAdniConversion({ MMSE_MMSCORE: 25 }))
      .rejects.toThrow('ML_ENGINE_TOKEN is not configured');

    expect(axios.get).not.toHaveBeenCalled();
    expect(axios.post).not.toHaveBeenCalled();
  });
});
