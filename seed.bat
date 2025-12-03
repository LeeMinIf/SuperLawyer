@echo off
set DATABASE_URL=mysql://root:root@localhost:3306/super_lawyer
npx tsx prisma/seed.ts
