const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

router.get('/', async (req, res) => {
  try {
    const companies = await prisma.company.findMany({
      select: {
        id: true,
        name: true,
      },
    });

    res.json(companies);
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const companyId = parseInt(req.params.id);

    if (isNaN(companyId)) {
      return res.status(400).json({ error: 'Invalid company ID' });
    }

    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: {
        id: true,
        name: true,
        jobOffers: {
          select: {
            id: true,
            title: true,
            desc: true,
            deadline: true,
            tags: true,
            speciality: true,
            createdAt: true,
            students: {
              select: {
                student: {
                  select: {
                    id: true,
                    pin: true,
                    phone: true,
                    group: true,
                  },
                },
                createdAt: true,
                acceptedAt: true,
                rejectedAt: true,
                rejectedComment: true,
              },
            },
          },
        },
      },
    });

    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const transformedCompany = {
      id: company.id,
      name: company.name,
      jobOffers: company.jobOffers.map(jobOffer => ({
        id: jobOffer.id,
        title: jobOffer.title,
        desc: jobOffer.desc,
        deadline: jobOffer.deadline,
        tags: jobOffer.tags,
        speciality: jobOffer.speciality,
        createdAt: jobOffer.createdAt,
        appliedStudents: jobOffer.students.map(application => ({
          ...application.student,
          applicationDate: application.createdAt,
          status: application.acceptedAt ? 'accepted' : 
                  application.rejectedAt ? 'rejected' : 'pending',
          acceptedAt: application.acceptedAt,
          rejectedAt: application.rejectedAt,
          rejectedComment: application.rejectedComment,
        })),
      })),
    };

    res.json(transformedCompany);
  } catch (error) {
    console.error('Error fetching company:', error);
    res.status(500).json({ error: 'Failed to fetch company' });
  }
});

module.exports = router;