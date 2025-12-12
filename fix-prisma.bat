@echo off
echo ========================================
echo Fixing Prisma Client Generation
echo ========================================
echo.

echo Step 1: Stopping all Node.js processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo Step 2: Removing Prisma client cache...
rmdir /s /q node_modules\.prisma 2>nul

echo Step 3: Generating Prisma Client...
call npx prisma generate

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo SUCCESS! Prisma Client generated.
    echo ========================================
    echo.
    echo You can now run: npm run dev
) else (
    echo.
    echo ========================================
    echo ERROR: Prisma generation failed.
    echo ========================================
    echo.
    echo Please close ALL applications using the project:
    echo - VS Code
    echo - Any terminal windows
    echo - Browser with dev tools open
    echo.
    echo Then run this script again.
)

pause
