const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgresql://postgres:admin%40123@localhost:5432/radhe_traders' });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seeding...');

  // 1. Create a user
  const passwordHash = await bcrypt.hash('admin@123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'admin@radhetraders.com' },
    update: {},
    create: {
      name: 'Shop Owner',
      email: 'admin@radhetraders.com',
      phone: '9876543210',
      password_hash: passwordHash,
    },
  });
  console.log('User created:', user.id);

  // 2. Create a business
  const business = await prisma.business.create({
    data: {
      name: 'Radhe Traders',
      ownerId: user.id,
      phone: '9876543210',
      address: 'Market Yard, Main Road',
    },
  });
  console.log('Business created:', business.id);

  // 3. Create a business user
  await prisma.businessUser.create({
    data: {
      businessId: business.id,
      userId: user.id,
      role: 'OWNER',
    },
  });

  // 4. Clean start - no dummy products or bills
  console.log('Clean database initialized with admin user and business.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
