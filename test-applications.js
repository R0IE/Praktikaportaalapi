const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createTestApplications() {
  console.log('Creating test applications...');

  try {
    await prisma.studentJobOffer.deleteMany({});
    console.log('Cleared existing applications');

    const applicationsToCreate = [
      { studentId: 1, jobOfferId: 1 },
      { studentId: 1, jobOfferId: 2 },
      { studentId: 1, jobOfferId: 3 },
      
      { studentId: 2, jobOfferId: 1 },
      { studentId: 2, jobOfferId: 4 },
      { studentId: 2, jobOfferId: 5 },
      
      { studentId: 3, jobOfferId: 2 },
      { studentId: 3, jobOfferId: 6 },
      { studentId: 3, jobOfferId: 7 },
      
      { studentId: 4, jobOfferId: 3 },
      { studentId: 4, jobOfferId: 8 },
      
      { studentId: 5, jobOfferId: 4 },
      { studentId: 5, jobOfferId: 5 },
      { studentId: 5, jobOfferId: 6 },
    ];

    let successCount = 0;
    for (const app of applicationsToCreate) {
      try {
        await prisma.studentJobOffer.create({ data: app });
        successCount++;
      } catch (error) {
        console.log(`Application already exists: Student ${app.studentId} -> Job ${app.jobOfferId}`);
      }
    }

    console.log(`Created ${successCount} test applications successfully!`);
    console.log('Applications summary:');
    console.log('- Student 1: Applied to job offers 1, 2, 3');
    console.log('- Student 2: Applied to job offers 1, 4, 5');
    console.log('- Student 3: Applied to job offers 2, 6, 7');
    console.log('- Student 4: Applied to job offers 3, 8');
    console.log('- Student 5: Applied to job offers 4, 5, 6');
    
  } catch (error) {
    console.error('Error creating test applications:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestApplications();