const axios = require('axios');

const ML_ENGINE_URL = process.env.ML_ENGINE_URL || 'http://localhost:5001';

function getAuthConfig() {
  const token = process.env.ML_ENGINE_TOKEN;
  if (!token) {
    throw new Error('ML_ENGINE_TOKEN is not configured');
  }
  return { headers: { Authorization: `Bearer ${token}` } };
}

class MLEngineService {
  static async checkHealth() {
    try {
      const response = await axios.get(`${ML_ENGINE_URL}/health`, getAuthConfig());
      return response.data;
    } catch (error) {
      console.error('ML Engine health check failed:', error.message);
      return { status: 'offline', error: error.message };
    }
  }

  static async assessAdniConversion(features) {
    const authConfig = getAuthConfig();
    try {
      const response = await axios.post(
        `${ML_ENGINE_URL}/adni/assess`,
        features,
        authConfig
      );
      return response.data;
    } catch (error) {
      console.error('ML Engine ADNI assessment failed:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error || 'ADNI assessment failed');
    }
  }
}

module.exports = MLEngineService;
