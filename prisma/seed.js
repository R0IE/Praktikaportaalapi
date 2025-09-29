const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  const students = await Promise.all([
    prisma.student.create({
      data: {
        pin: '39001010000',
        phone: '+372 5551111',
        group: 'IT-21A',
      },
    }),
    prisma.student.create({
      data: {
        pin: '39001020000',
        phone: '+372 5552222',
        group: 'IT-21A',
      },
    }),
    prisma.student.create({
      data: {
        pin: '39001030000',
        phone: '+372 5553333',
        group: 'IT-21B',
      },
    }),
    prisma.student.create({
      data: {
        pin: '39001040000',
        phone: '+372 5554444',
        group: 'IT-21B',
      },
    }),
    prisma.student.create({
      data: {
        pin: '39001050000',
        phone: '+372 5555555',
        group: 'IT-22A',
      },
    }),
  ]);

  console.log(`Created ${students.length} students`);

  const companies = await Promise.all([
    prisma.company.create({
      data: {
        name: 'TechCorp AS',
        regnr: '12345678',
        contactFirstName: 'Mari',
        contactLastName: 'Kask',
        contactPhone: '+372 6661111',
        contactEmail: 'mari.kask@techcorp.ee',
        logo: 'https://example.com/techcorp-logo.png',
      },
    }),
    prisma.company.create({
      data: {
        name: 'InnoSoft OÜ',
        regnr: '23456789',
        contactFirstName: 'Peeter',
        contactLastName: 'Tamm',
        contactPhone: '+372 6662222',
        contactEmail: 'peeter.tamm@innosoft.ee',
        logo: 'https://example.com/innosoft-logo.png',
      },
    }),
    prisma.company.create({
      data: {
        name: 'DigitalHub AS',
        regnr: '34567890',
        contactFirstName: 'Liisa',
        contactLastName: 'Org',
        contactPhone: '+372 6663333',
        contactEmail: 'liisa.org@digitalhub.ee',
        logo: 'https://example.com/digitalhub-logo.png',
      },
    }),
    prisma.company.create({
      data: {
        name: 'CodeFactory OÜ',
        regnr: '45678901',
        contactFirstName: 'Jaan',
        contactLastName: 'Kivi',
        contactPhone: '+372 6664444',
        contactEmail: 'jaan.kivi@codefactory.ee',
        logo: 'https://example.com/codefactory-logo.png',
      },
    }),
  ]);

  console.log(`Created ${companies.length} companies`);

  const jobOffers = [];
  
  for (const company of companies) {
    const offers = await Promise.all([
      prisma.jobOffer.create({
        data: {
          companyId: company.id,
          title: `Frontend Developer - ${company.name}`,
          desc: `Otsime motiveeritud frontend arendajat meie ${company.name} meeskonda. Töötame React ja TypeScript tehnoloogiatega.`,
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
          poster: 'https://example.com/frontend-job.jpg',
          tags: 'React,TypeScript,JavaScript,CSS,HTML',
          speciality: 'IT',
        },
      }),
      prisma.jobOffer.create({
        data: {
          companyId: company.id,
          title: `Backend Developer - ${company.name}`,
          desc: `Otsime backend arendajat, kes aitaks meil luua skaleeritavaid API-sid ja süsteeme ${company.name} jaoks.`,
          deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days from now
          poster: 'https://example.com/backend-job.jpg',
          tags: 'Node.js,Express,PostgreSQL,API,REST',
          speciality: 'IT',
        },
      }),
    ]);
    jobOffers.push(...offers);
  }

  console.log(`Created ${jobOffers.length} job offers`);

  const studentRole = await prisma.role.create({
    data: { name: 'student' },
  });

  const companyRole = await prisma.role.create({
    data: { name: 'company' },
  });

  const adminRole = await prisma.role.create({
    data: { name: 'admin' },
  });

  const permissions = await Promise.all([
    prisma.permission.create({ data: { id: 'read:companies', name: 'Read Companies' } }),
    prisma.permission.create({ data: { id: 'read:job-offers', name: 'Read Job Offers' } }),
    prisma.permission.create({ data: { id: 'apply:job-offers', name: 'Apply to Job Offers' } }),
    prisma.permission.create({ data: { id: 'manage:companies', name: 'Manage Companies' } }),
    prisma.permission.create({ data: { id: 'manage:job-offers', name: 'Manage Job Offers' } }),
  ]);

  console.log(`Created ${permissions.length} permissions and 3 roles`);

  const hashedPassword = await bcrypt.hash('password123', 10);
  const testUser = await prisma.user.create({
    data: {
      email: 'admin@praktikaportaal.ee',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'User',
    },
  });

  await prisma.userRole.create({
    data: {
      userId: testUser.id,
      roleId: adminRole.id,
    },
  });

  console.log('Created test admin user: admin@praktikaportaal.ee / password123');

  console.log('Seed completed successfully!');
  console.log('Summary:');
  console.log(`- ${students.length} students`);
  console.log(`- ${companies.length} companies`);
  console.log(`- ${jobOffers.length} job offers`);
  console.log(`- 3 roles and ${permissions.length} permissions`);
  console.log(`- 1 admin user`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });