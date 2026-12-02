const previousCorsOrigin = process.env.CORS_ORIGIN;
process.env.CORS_ORIGIN = 'https://demo.example';

const request = require('supertest');
const app = require('../src/app');

afterAll(() => {
  if (previousCorsOrigin === undefined) {
    delete process.env.CORS_ORIGIN;
  } else {
    process.env.CORS_ORIGIN = previousCorsOrigin;
  }
});

describe('CORS configuration', () => {
  it('allows the configured frontend origin', async () => {
    const response = await request(app)
      .get('/api/swagger.json')
      .set('Origin', 'https://demo.example');

    expect(response.headers['access-control-allow-origin']).toBe('https://demo.example');
  });

  it('does not allow other origins when a frontend origin is configured', async () => {
    const response = await request(app)
      .get('/api/swagger.json')
      .set('Origin', 'https://untrusted.example');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
