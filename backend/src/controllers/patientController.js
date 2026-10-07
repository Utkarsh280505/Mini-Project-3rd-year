const prisma = require('../config/db');

const getAllPatients = async (req, res) => {
  try {
    const patients = await prisma.patientProfile.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        sessions: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: { riskReport: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(patients);
  } catch (error) {
    console.error('getAllPatients error:', error);
    return res.status(500).json({ error: 'Failed to fetch patients' });
  }
};

const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;
    const patient = await prisma.patientProfile.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        sessions: {
          orderBy: { createdAt: 'desc' },
          include: {
            modalityData: true,
            riskReport: true
          }
        }
      }
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    // Ownership & Role-based Authorization check
    if (req.user.role !== 'CLINICIAN' && patient.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: You cannot access another patient record' });
    }

    return res.json(patient);
  } catch (error) {
    console.error('getPatientById error:', error);
    return res.status(500).json({ error: 'Failed to fetch patient details' });
  }
};

module.exports = { getAllPatients, getPatientById };
