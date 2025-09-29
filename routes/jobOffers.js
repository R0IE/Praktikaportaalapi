const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

router.post('/:id/apply', async (req, res) => {
  try {
    const jobOfferId = parseInt(req.params.id);
    const { studentId } = req.body;

    if (isNaN(jobOfferId)) {
      return res.status(400).json({ error: 'Invalid job offer ID' });
    }

    if (!studentId) {
      return res.status(400).json({ error: 'Student ID is required' });
    }
    const jobOffer = await prisma.jobOffer.findUnique({
      where: { id: jobOfferId },
      include: {
        company: {
          select: { name: true },
        },
      },
    });

    if (!jobOffer) {
      return res.status(404).json({ error: 'Job offer not found' });
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const existingApplication = await prisma.studentJobOffer.findUnique({
      where: {
        studentId_jobOfferId: {
          studentId: studentId,
          jobOfferId: jobOfferId,
        },
      },
    });

    if (existingApplication) {
      return res.status(409).json({ error: 'Student has already applied to this job offer' });
    }

    const application = await prisma.studentJobOffer.create({
      data: {
        studentId: studentId,
        jobOfferId: jobOfferId,
      },
      include: {
        student: {
          select: {
            id: true,
            pin: true,
            group: true,
          },
        },
        jobOffer: {
          select: {
            id: true,
            title: true,
            company: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json({
      message: 'Application submitted successfully',
      application: {
        studentId: application.studentId,
        jobOfferId: application.jobOfferId,
        student: application.student,
        jobOffer: application.jobOffer,
        appliedAt: application.createdAt,
      },
    });
  } catch (error) {
    console.error('Error creating application:', error);
    res.status(500).json({ error: 'Failed to submit application' });
  }
});

router.get('/', async (req, res) => {
  try {
    const jobOffers = await prisma.jobOffer.findMany({
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            students: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(jobOffers);
  } catch (error) {
    console.error('Error fetching job offers:', error);
    res.status(500).json({ error: 'Failed to fetch job offers' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const jobOfferId = parseInt(req.params.id);

    if (isNaN(jobOfferId)) {
      return res.status(400).json({ error: 'Invalid job offer ID' });
    }

    const jobOffer = await prisma.jobOffer.findUnique({
      where: { id: jobOfferId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            contactEmail: true,
            contactPhone: true,
          },
        },
        students: {
          include: {
            student: {
              select: {
                id: true,
                pin: true,
                phone: true,
                group: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!jobOffer) {
      return res.status(404).json({ error: 'Job offer not found' });
    }

    res.json(jobOffer);
  } catch (error) {
    console.error('Error fetching job offer:', error);
    res.status(500).json({ error: 'Failed to fetch job offer' });
  }
});

module.exports = router;