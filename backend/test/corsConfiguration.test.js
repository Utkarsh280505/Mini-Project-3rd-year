const previousCorsOrigin = process.env.CORS_ORIGIN;
process.env.CORS_ORIGIN = [
  'https://demo.example/',
  'https://mini-project-3rd-year-oldhash-utkarsh280505s-projects.vercel.app/',
  'https://neuroearly-prod.vercel.app',
  'https://preview-*.custom.example'
].join(',');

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

  it('allows Vercel preview URLs for the same Vercel project or team', async () => {
    const teamPreviewResponse = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'https://mini-project-3rd-year-g1a6i9j51-utkarsh280505s-projects.vercel.app')
      .set('Access-Control-Request-Method', 'POST');

    expect(teamPreviewResponse.headers['access-control-allow-origin']).toBe(
      'https://mini-project-3rd-year-g1a6i9j51-utkarsh280505s-projects.vercel.app'
    );

    const projectPreviewResponse = await request(app)
      .get('/api/swagger.json')
      .set('Origin', 'https://neuroearly-prod-abc123.vercel.app');

    expect(projectPreviewResponse.headers['access-control-allow-origin']).toBe(
      'https://neuroearly-prod-abc123.vercel.app'
    );
  });

  it('allows wildcard entries in CORS_ORIGIN', async () => {
    const response = await request(app)
      .get('/api/swagger.json')
      .set('Origin', 'https://preview-123.custom.example');

    expect(response.headers['access-control-allow-origin']).toBe('https://preview-123.custom.example');
  });

  it('does not allow other origins when a frontend origin is configured', async () => {
    const response = await request(app)
      .get('/api/swagger.json')
      .set('Origin', 'https://untrusted.example');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();

    const untrustedVercel = await request(app)
      .get('/api/swagger.json')
      .set('Origin', 'https://evil-site.vercel.app');

    expect(untrustedVercel.headers['access-control-allow-origin']).toBeUndefined();
  });
});
