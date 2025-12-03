@echo off
set DATABASE_URL=mysql://root:root@localhost:3306/super_lawyer
node test-prisma.js
