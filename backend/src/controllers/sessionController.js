const prisma = require('../config/db');

// Valid state machine transitions per synopsis
const VALID_STATUSES = ['CREATED', 'CAPTURING', 'PROCESSING', 'FUSED', 'UNDER_REVIEW', 'COMPLETED'];

const createSession = async (req, res) => {
  try {
    let patientId = req.body.patientId;

    // If logged in as patient and patientId not provided, get from profile
    if (!patientId && req.user.role === 'PATIENT') {
      const profile = await prisma.patientProfile.findUnique({ where: { userId: req.user.id } });
      if (profile) patientId = profile.id;
    }

    if (!patientId) {
      return res.status(400).json({ error: 'Patient ID is required' });
    }

    const session = await prisma.assessmentSession.create({
      data: {
        patientId,
        clinicianId: req.user.role === 'CLINICIAN' ? req.user.id : null,
        status: 'CREATED',
        notes: req.body.notes || 'New multi-modal assessment session'
      },
      include: {
        patient: { include: { user: { select: { name: true, email: true } } } }
      }
    });

    return res.status(201).json(session);
  } catch (error) {
    console.error('createSession error:', error);
    return res.status(500).json({ error: 'Failed to create assessment session' });
  }
};

const getSessionById = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await prisma.assessmentSession.findUnique({
      where: { id },
      include: {
        patient: { include: { user: { select: { name: true, email: true } } } },
        modalityData: true,
        riskReport: true
      }
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Ownership check
    if (req.user.role !== 'CLINICIAN' && session.patient?.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: You do not have permission to view this assessment session' });
    }

    return res.json(session);
  } catch (error) {
    console.error('getSessionById error:', error);
    return res.status(500).json({ error: 'Failed to fetch session' });
  }
};

const getPatientSessions = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Check authorization for patient
    if (req.user.role !== 'CLINICIAN') {
      const profile = await prisma.patientProfile.findUnique({ where: { userId: req.user.id } });
      if (!profile || profile.id !== patientId) {
        return res.status(403).json({ error: 'Forbidden: You cannot view another patient sessions' });
      }
    }

    const sessions = await prisma.assessmentSession.findMany({
      where: { patientId },
      orderBy: { createdAt: 'desc' },
      include: {
        modalityData: true,
        riskReport: true
      }
    });

    return res.json(sessions);
  } catch (error) {
    console.error('getPatientSessions error:', error);
    return res.status(500).json({ error: 'Failed to fetch patient sessions' });
  }
};

const updateSessionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (status && !VALID_STATUSES.includes(status.toUpperCase())) {
      return res.status(400).json({ error: `Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}` });
    }

    const session = await prisma.assessmentSession.update({
      where: { id },
      data: {
        ...(status ? { status: status.toUpperCase() } : {}),
        ...(notes !== undefined ? { notes } : {})
      },
      include: {
        modalityData: true,
        riskReport: true
      }
    });

    return res.json(session);
  } catch (error) {
    console.error('updateSessionStatus error:', error);
    return res.status(500).json({ error: 'Failed to update session status' });
  }
};

const reviewSession = async (req, res) => {
  try {
    const { id } = req.params;
    const { clinicianNotes, updatedRiskBand } = req.body;

    const session = await prisma.assessmentSession.findUnique({
      where: { id },
      include: { riskReport: true }
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Update risk report notes & sign off
    if (session.riskReport) {
      await prisma.riskReport.update({
        where: { id: session.riskReport.id },
        data: {
          clinicianNotes: clinicianNotes || session.riskReport.clinicianNotes,
          ...(updatedRiskBand ? { riskBand: updatedRiskBand } : {}),
          reviewedBy: req.user.name || req.user.email,
          reviewedAt: new Date()
        }
      });
    }

    // Advance state to COMPLETED
    const updatedSession = await prisma.assessmentSession.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        clinicianId: req.user.id
      },
      include: {
        patient: { include: { user: { select: { name: true, email: true } } } },
        modalityData: true,
        riskReport: true
      }
    });

    return res.json(updatedSession);
  } catch (error) {
    console.error('reviewSession error:', error);
    return res.status(500).json({ error: 'Failed to submit doctor review' });
  }
};

module.exports = {
  createSession,
  getSessionById,
  getPatientSessions,
  updateSessionStatus,
  reviewSession
};
