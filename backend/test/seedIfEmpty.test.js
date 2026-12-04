jest.mock('../src/config/db', () => ({
  user: {
    count: jest.fn(),
    deleteMany: jest.fn(),
    create: jest.fn(),
  },
  riskReport: { deleteMany: jest.fn(), create: jest.fn() },
  modalityData: { deleteMany: jest.fn(), createMany: jest.fn() },
  assessmentSession: { deleteMany: jest.fn(), create: jest.fn() },
  careAssignment: { deleteMany: jest.fn() },
  organizationPatient: { deleteMany: jest.fn() },
  organizationMembership: { deleteMany: jest.fn() },
  organization: { deleteMany: jest.fn(), create: jest.fn() },
  patientProfile: { deleteMany: jest.fn() },
}));

const prisma = require('../src/config/db');
const { seedIfEmpty } = require('../src/seed');

describe('seedIfEmpty', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('skips seeding when users already exist', async () => {
    prisma.user.count.mockResolvedValue(2);

    const seeded = await seedIfEmpty();

    expect(seeded).toBe(false);
    expect(prisma.user.deleteMany).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('seeds demo clinician and patient accounts when database has no users', async () => {
    prisma.user.count.mockResolvedValue(0);
    prisma.user.create
      .mockResolvedValueOnce({ id: 'clinician-1', name: 'Dr. Ananya Sharma, MD' })
      .mockResolvedValueOnce({ id: 'patient-1', patient: { id: 'profile-1' } })
      .mockResolvedValueOnce({ id: 'patient-2', patient: { id: 'profile-2' } });
    prisma.assessmentSession.create
      .mockResolvedValueOnce({ id: 'session-1' })
      .mockResolvedValueOnce({ id: 'session-2' });

    const seeded = await seedIfEmpty();

    expect(seeded).toBe(true);
    expect(prisma.user.create).toHaveBeenCalledTimes(3);
    expect(prisma.user.create).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'doctor@neuroearly.ai',
          role: 'CLINICIAN',
        }),
      })
    );
    expect(prisma.organization.create).toHaveBeenCalledTimes(1);
  });
});
