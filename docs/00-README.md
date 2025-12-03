# Super Lawyer System - Documentation

Welcome to the Super Lawyer System documentation. This folder contains all the technical documentation needed to build, deploy, and maintain the system.

## 📚 Documentation Structure

### Getting Started
- [01-Tech-Stack.md](01-Tech-Stack.md) - Complete technology stack overview
- [02-Build-Flow.md](02-Build-Flow.md) - Step-by-step build process

### Database & Backend
- [03-Database-Schema.md](03-Database-Schema.md) - Complete Prisma schema and ERD
- [04-API-Routes.md](04-API-Routes.md) - All API endpoints and examples

### Frontend
- [05-Frontend-Structure.md](05-Frontend-Structure.md) - Page structure and components
- [06-Authentication.md](06-Authentication.md) - Auth setup and RBAC implementation

### Data Management
- [07-Excel-Import.md](07-Excel-Import.md) - Excel import system and field mapping
- [08-Seed-Data.md](08-Seed-Data.md) - Database seeding scripts

### Deployment
- [09-Deployment.md](09-Deployment.md) - General deployment guide (multiple platforms)
- [10-Environment-Setup.md](10-Environment-Setup.md) - Environment variables and configuration
- [13-AWS-Deployment.md](13-AWS-Deployment.md) - ⭐ **AWS deployment guide (Amplify + RDS)** - Recommended

### SaaS & Team Collaboration
- [11-Multi-Tenancy-SaaS.md](11-Multi-Tenancy-SaaS.md) - Multi-tenant architecture with feature flags
- [12-GitHub-Workflow.md](12-GitHub-Workflow.md) - Team collaboration and Git workflow

## 🚀 Quick Start

1. Read [01-Tech-Stack.md](01-Tech-Stack.md) to understand the technology choices
2. Follow [02-Build-Flow.md](02-Build-Flow.md) for the complete build process
3. Refer to [03-Database-Schema.md](03-Database-Schema.md) to set up your database
4. Use [09-Deployment.md](09-Deployment.md) when ready to deploy

## 📖 Key Documents

- **For Developers**: Start with Build Flow and Database Schema
- **For DevOps**: Focus on Deployment and Environment Setup
- **For Data Migration**: Read Excel Import guide
- **For Understanding Business Logic**: Refer to main CLAUDE.md in root

## 🔗 Related Files

- [/CLAUDE.md](/CLAUDE.md) - Master specification (business requirements)
- [/prisma/schema.prisma](/prisma/schema.prisma) - Database schema
- [/.env.example](/.env.example) - Environment variables template

## 📝 Notes

- All code examples are production-ready
- Follow the build flow sequentially for best results
- Each document is self-contained but references others when needed
- Update these docs as the system evolves

---

**Last Updated**: December 2025
**System Version**: 1.0
**Target Framework**: Next.js 14+ with App Router
