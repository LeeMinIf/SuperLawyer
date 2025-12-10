import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedDepartments() {
  console.log('🏢 Seeding departments...');

  // Get the first company to add departments to
  const company = await prisma.company.findFirst();

  if (!company) {
    console.log('⚠️  No company found. Skipping department seeding.');
    return;
  }

  const departments = [
    {
      name: 'Engineering',
      description: 'Software development and technical operations',
      headOfDepartment: 'Sarah Chen',
      color: 'blue',
      companyId: company.id,
    },
    {
      name: 'Marketing',
      description: 'Brand management and customer outreach',
      headOfDepartment: 'Marcus Johnson',
      color: 'purple',
      companyId: company.id,
    },
    {
      name: 'Design',
      description: 'UI/UX and creative design',
      headOfDepartment: 'Emily Rodriguez',
      color: 'pink',
      companyId: company.id,
    },
    {
      name: 'Sales',
      description: 'Customer acquisition and revenue growth',
      headOfDepartment: 'David Kim',
      color: 'green',
      companyId: company.id,
    },
    {
      name: 'Accounts',
      description: 'Financial management and accounting',
      headOfDepartment: null,
      color: 'orange',
      companyId: company.id,
    },
    {
      name: 'HR',
      description: 'Human resources and personnel management',
      headOfDepartment: null,
      color: 'red',
      companyId: company.id,
    },
  ];

  for (const dept of departments) {
    await prisma.department.upsert({
      where: {
        companyId_name: {
          companyId: dept.companyId,
          name: dept.name,
        },
      },
      update: dept,
      create: dept,
    });
  }

  console.log('✅ Departments seeded successfully!');
}
