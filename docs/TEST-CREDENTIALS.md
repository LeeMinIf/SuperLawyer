# Test Credentials - Super Lawyer System

**IMPORTANT**: All test users use the same password for development/testing purposes.

---

## 🔐 Standard Password

All test accounts use this password:

```
SuperLawyer@2025!
```

---

## 👥 User Accounts

### SuperAdmin (RUBIX Staff Only)
```
Email:    superadmin@rubix.com.my
Password: SuperLawyer@2025!
Role:     SuperAdmin
Company:  RUBIX (No company - system-wide access)
```

**Permissions:**
- Full system control across all companies
- Manage all users and companies
- Access all modules and settings
- Override all permissions

---

### Admin (Company-Level)
```
Email:    admin@ash.com
Password: SuperLawyer@2025!
Role:     Admin
Company:  Asiah Hisam & Co
```

**Permissions:**
- Manage users within company
- Assign roles (Admin, Manager, User)
- View all departments
- Access all modules (if enabled)
- Cannot create SuperAdmin users

---

### Managers (Department-Level)

All managers use password: `SuperLawyer@2025!`

```
manager.marketing@ash.com       - Manager (Marketing)
manager.accounts@ash.com        - Manager (Accounts)
manager.pot-poc@ash.com         - Manager (POT/POC)
manager.litigation@ash.com      - Manager (Litigation)
manager.co-tat@ash.com          - Manager (CO TAT)
manager.hr@ash.com              - Manager (HR)
```

**Permissions:**
- Manage data within their department
- Assign tasks within department
- Edit and delete department data
- View department reports
- Cannot manage users

---

### Users (Data Entry)

All users use password: `SuperLawyer@2025!`

```
user.marketing@ash.com          - User (Marketing)
user.accounts@ash.com           - User (Accounts)
user.pot-poc@ash.com            - User (POT/POC)
user.litigation@ash.com         - User (Litigation)
user.co-tat@ash.com             - User (CO TAT)
user.hr@ash.com                 - User (HR)
```

**Permissions:**
- Input data in forms only
- View data in their department
- Cannot edit or delete data
- Read-only dashboards

---

### PIC/Agents (Test Users)

All PICs use password: `SuperLawyer@2025!`

```
ahmad.hafiz@ash.com             - Ahmad Hafiz (POT/POC)
siti.nurhaliza@ash.com          - Siti Nurhaliza (POT/POC)
lee.weiming@ash.com             - Lee Wei Ming (Litigation)
rajesh.kumar@ash.com            - Rajesh Kumar (Accounts)
```

---

## 🔄 Password Reset

To reset all test passwords to `SuperLawyer@2025!`:

```bash
npm run db:seed
```

This will recreate all users with the standard password.

---

## ⚠️ Security Notes

### Development/Testing Environment
- The password `SuperLawyer@2025!` is for **development and testing only**
- Never use this password in production
- Change all passwords before deploying to production

### Production Environment
- Use strong, unique passwords for each account
- Enable password policies (minimum length, complexity)
- Implement password expiry and rotation
- Use environment variables for admin credentials
- Enable 2FA for SuperAdmin and Admin accounts

---

## 📝 Password Policy

The system enforces the following password requirements:

- Minimum length: 8 characters
- Must contain uppercase and lowercase letters
- Must contain at least one number
- Must contain at least one special character
- Cannot be a common password

The test password `SuperLawyer@2025!` meets all these requirements.

---

## 🔐 Role Hierarchy

```
SuperAdmin (RUBIX)
    ↓
Admin (Company-Level)
    ↓
Manager (Department-Level)
    ↓
User (Data Entry)
```

For detailed permissions, see [15-Role-Hierarchy-Permissions.md](./15-Role-Hierarchy-Permissions.md)

---

**Document Version:** 1.0
**Last Updated:** 2025-12-09
**Developer:** RUBIX TECHNOLOGY (M) SDN. BHD.
