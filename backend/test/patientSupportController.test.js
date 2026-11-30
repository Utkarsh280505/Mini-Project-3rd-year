jest.mock('axios', () => ({ post: jest.fn() }));

const axios = require('axios');
const { sendPatientSupportMessage } = require('../src/controllers/patientSupportController');

const createResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  }
});

describe('patient support messages', () => {
  const originalApiKey = process.env.CHATBOT_API_KEY;

  beforeEach(() => {
    delete process.env.CHATBOT_API_KEY;
    jest.clearAllMocks();
  });

  afterAll(() => {
    if (originalApiKey === undefined) delete process.env.CHATBOT_API_KEY;
    else process.env.CHATBOT_API_KEY = originalApiKey;
  });

  it('returns the assessment help answer for a patient question', async () => {
    const res = createResponse();

    await sendPatientSupportMessage({ body: { message: 'How does the assessment work?', providerConsent: true } }, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.mode).toBe('faq');
    expect(res.body.answer).toMatch(/speech, movement, eye-tracking, and cognitive activities/);
  });

  it('explains the app purpose when the generative model is not configured', async () => {
    const res = createResponse();

    await sendPatientSupportMessage({ body: { message: 'What does this app do?', providerConsent: true } }, res);

    expect(res.body.mode).toBe('faq');
    expect(res.body.answer).toMatch(/research prototype that helps patients complete guided screening activities/);
  });

  it('does not interpret personal scores as a diagnosis', async () => {
    const res = createResponse();

    await sendPatientSupportMessage({ body: { message: 'What does my screening score mean?', providerConsent: true } }, res);

    expect(res.body.answer).toMatch(/not a diagnosis or a calibrated probability/);
  });

  it('answers platform questions with the configured generative model', async () => {
    process.env.CHATBOT_API_KEY = 'test-key';
    axios.post.mockResolvedValue({ data: { choices: [{ message: { content: 'NeuroEarly helps guide research screening activities.' } }] } });
    const res = createResponse();

    await sendPatientSupportMessage({ body: { message: 'What does this app do?', providerConsent: true } }, res);

    expect(axios.post).toHaveBeenCalledWith(
      'https://api.openai.com/v1/chat/completions',
      expect.objectContaining({
        model: 'gpt-4o-mini',
        messages: expect.arrayContaining([expect.objectContaining({ role: 'system' })])
      }),
      expect.objectContaining({ headers: { Authorization: 'Bearer test-key' }, timeout: 15000 })
    );
    expect(res.body).toEqual({ answer: 'NeuroEarly helps guide research screening activities.', mode: 'generative' });
  });

  it('keeps medical questions away from the generative model', async () => {
    process.env.CHATBOT_API_KEY = 'test-key';
    const res = createResponse();

    await sendPatientSupportMessage({ body: { message: 'What medicine should I take for memory loss?', providerConsent: true } }, res);

    expect(axios.post).not.toHaveBeenCalled();
    expect(res.body.mode).toBe('guardrail');
    expect(res.body.answer).toMatch(/discuss symptoms, treatment, and individual results with your clinician/i);
  });

  it('rejects empty or oversized messages', async () => {
    const emptyResponse = createResponse();
    const longResponse = createResponse();

    await sendPatientSupportMessage({ body: { message: '  ', providerConsent: true } }, emptyResponse);
    await sendPatientSupportMessage({ body: { message: 'x'.repeat(501), providerConsent: true } }, longResponse);

    expect(emptyResponse.statusCode).toBe(400);
    expect(longResponse.statusCode).toBe(400);
  });
});