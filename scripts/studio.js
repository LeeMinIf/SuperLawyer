// Script to run Prisma Studio with DATABASE_URL
const { execSync } = require('child_process');

// Set DATABASE_URL
process.env.DATABASE_URL = 'mysql://root:root@localhost:3306/super_lawyer';

// Run Prisma Studio
execSync('npx prisma studio', { stdio: 'inherit', env: process.env });
