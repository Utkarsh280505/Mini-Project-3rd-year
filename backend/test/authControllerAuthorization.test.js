jest.mock('../src/config/db', () => ({
  user: {
    findUnique: jest.fn(),
    create: jest.fn()
  }
}));

const prisma = require('../src/config/db');
const { register, login } = require('../src/controllers/authController');

describe('public registration authorization', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('prevents public self-registration for clinician and administrator roles', async () => {
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    await register({ body: { name: 'Synthetic Staff', email: 'staff@example.test', password: 'synthetic-password', role: 'CLINICIAN' } }, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Staff accounts must be provisioned through an authorized process'
    });
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('also rejects administrator role requests during public registration', async () => {
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    await register({ body: { name: 'Synthetic Admin', email: 'admin@example.test', password: 'synthetic-password', role: 'ADMIN' } }, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('rejects registration emails with a one-character domain label', async () => {
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    await register({ body: { name: 'Test Patient', email: 'abc@h.com', password: 'test-password' } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Enter a valid email address with a complete domain' });
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('rejects login emails with a one-character domain label before lookup', async () => {
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    await login({ body: { email: 'abc@h.com', password: 'test-password' } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Enter a valid email address with a complete domain' });
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it('accepts a complete email domain during login', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    await login({ body: { email: 'abc@example.com', password: 'test-password' } }, res);

    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: 'abc@example.com' },
      include: { patient: true }
    });
    expect(res.status).toHaveBeenCalledWith(401);
  });
});
