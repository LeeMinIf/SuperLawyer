# 🔧 TROUBLESHOOTING GUIDE

## ❌ Error: `TypeError: __webpack_modules__[moduleId] is not a function`

### Cause
Prisma Client was not properly generated due to file locks from running Node.js processes.

---

## ✅ SOLUTION (Choose One)

### **Option 1: Automated Fix (Recommended)**

1. **Close ALL applications**:
   - Close VS Code
   - Close all terminal windows
   - Close browser dev tools
   - Stop any running `npm run dev` processes

2. **Run the fix script**:
   ```cmd
   cd C:\Users\Raif Hakimi\Documents\RUBIX\super-lawyer-system
   fix-prisma.bat
   ```

3. **Restart development server**:
   ```cmd
   npm run dev
   ```

---

### **Option 2: Manual Fix**

1. **Stop all Node.js processes**:
   - Press `Ctrl+C` in all terminal windows
   - Close VS Code completely
   - Wait 5 seconds

2. **Kill remaining Node processes** (if needed):
   ```cmd
   taskkill /F /IM node.exe
   ```

3. **Delete Prisma cache**:
   ```cmd
   cd C:\Users\Raif Hakimi\Documents\RUBIX\super-lawyer-system
   rmdir /s /q node_modules\.prisma
   ```

4. **Regenerate Prisma Client**:
   ```cmd
   npx prisma generate
   ```

5. **Restart development server**:
   ```cmd
   npm run dev
   ```

---

### **Option 3: Restart Computer** (If above fails)

Sometimes Windows file locks are stubborn. If the above solutions don't work:

1. Save all your work
2. Restart your computer
3. Open terminal in project directory
4. Run:
   ```cmd
   npx prisma generate
   npm run dev
   ```

---

## 📋 Verification

After running the fix, verify it worked:

1. **Check Prisma Client exists**:
   ```cmd
   dir node_modules\.prisma\client
   ```
   You should see files including `index.js`

2. **Check for errors**:
   ```cmd
   npm run dev
   ```
   Server should start without errors

3. **Test login**:
   - Open http://localhost:3000
   - Login with Front Desk credentials
   - Verify dashboard loads

---

## 🔍 Common Issues

### Issue: "Cannot find module '@prisma/client'"

**Solution**:
```cmd
npm install @prisma/client
npx prisma generate
```

---

### Issue: "Database not in sync with schema"

**Solution**:
```cmd
npx prisma db push
npx prisma generate
```

---

### Issue: "Port 3000 already in use"

**Solution**:
```cmd
# Kill process on port 3000
npx kill-port 3000

# Or use different port
npm run dev -- -p 3001
```

---

### Issue: ERD Generator causing locks

**Already Fixed**: The ERD generator has been temporarily disabled in `schema.prisma`

To re-enable later (after development):
```prisma
generator erd {
  provider = "prisma-erd-generator"
  output   = "../docs/erd.svg"
}
```

---

## 🧪 Test Credentials

After fixing, test with these credentials:

**Front Desk User**:
- Email: `frontdesk@ahs.com`
- Password: `SuperLawyer@2025!`

**Admin User**:
- Email: `admin@ahs.com`
- Password: `SuperLawyer@2025!`

---

## 📞 Still Having Issues?

If none of the above works:

1. **Check MySQL is running**:
   ```cmd
   mysql -u root -p
   ```

2. **Verify .env file**:
   ```
   DATABASE_URL="mysql://root:password@localhost:3306/super_lawyer"
   ```

3. **Check Node.js version**:
   ```cmd
   node --version
   ```
   Should be v18 or higher

4. **Reinstall dependencies**:
   ```cmd
   rmdir /s /q node_modules
   del package-lock.json
   npm install
   npx prisma generate
   ```

---

## ✅ Quick Fix Checklist

- [ ] Closed all applications
- [ ] Stopped all Node processes
- [ ] Deleted `.prisma` folder
- [ ] Ran `npx prisma generate`
- [ ] Restarted dev server
- [ ] Tested login

---

## 🎯 What Should Work After Fix

✅ Development server starts
✅ No Prisma Client errors
✅ Can login to dashboard
✅ Front Desk features accessible:
  - Dashboard at `/dashboard/front-desk`
  - Import CSV at `/dashboard/front-desk/import`
  - Export CSV at `/dashboard/front-desk/export`
  - File Intake Form at `/dashboard/front-desk-intake`

---

**Last Updated**: December 10, 2025
