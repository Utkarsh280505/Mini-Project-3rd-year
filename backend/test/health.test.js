const request = require('supertest');
const app = require('../src/app');

describe('GET /', () => {
  it('should return 200 OK with service metadata and endpoint links', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body).toHaveProperty('service', 'neuroearly-backend');
    expect(res.body).toHaveProperty('endpoints.health', '/health');
    expect(res.body).toHaveProperty('endpoints.docs', '/api/docs');
  });
});

describe('GET /health', () => {
  it('should return 200 OK and status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body).toHaveProperty('service', 'neuroearly-backend');
  });
});
