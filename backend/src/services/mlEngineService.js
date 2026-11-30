const axios = require('axios');

const ML_ENGINE_URL = process.env.ML_ENGINE_URL || 'http://localhost:5001';

class MLEngineService {
  static async checkHealth() {
    try {
      const response = await axios.get(`${ML_ENGINE_URL}/health`);
      return response.data;
    } catch (error) {
      console.error('ML Engine health check failed:', error.message);
      return { status: 'offline', error: error.message };
    }
  }

  static async assessAdniConversion(features) {
    try {
      const response = await axios.post(`${ML_ENGINE_URL}/adni/assess`, features);
      return response.data;
    } catch (error) {
      console.error('ML Engine ADNI assessment failed:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error || 'ADNI assessment failed');
    }
  }
}

module.exports = MLEngineService;
