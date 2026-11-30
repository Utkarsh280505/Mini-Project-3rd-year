const request = require('supertest');

const app = require('../src/app');

describe('public platform support route', () => {
  it('allows visitors to ask general support questions with provider consent', async () => {
    const response = await request(app)
      .post('/api/patient-support/message')
      .send({ message: 'How does the assessment work?', providerConsent: true });

    expect(response.status).toBe(200);
    expect(response.body.answer).toMatch(/speech, movement, eye-tracking, and cognitive activities/);
  });

  it('requires provider-processing consent', async () => {
    const response = await request(app)
      .post('/api/patient-support/message')
      .send({ message: 'How does the assessment work?' });

    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/consent/i);
  });
});