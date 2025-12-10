// Cross-platform seed script runner
// Sets DATABASE_URL and runs the TypeScript seed file

const { execSync } = require('child_process');
const path = require('path');

// Set environment variable (use empty password for Laragon default)
process.env.DATABASE_URL = 'mysql://root:@localhost:3306/super_lawyer';

console.log('🌱 Running database seed with MySQL connection...\n');

try {
  // Run the seed script
  execSync('npx tsx prisma/seed.ts', {
    stdio: 'inherit',
    env: process.env,
    cwd: path.join(__dirname, '..')
  });
} catch (error) {
  process.exit(1);
}
