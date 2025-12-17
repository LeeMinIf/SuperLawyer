@echo off
REM ============================================
REM Super Lawyer System - Database Setup Script
REM ============================================
echo.
echo ======================================
echo SUPER LAWYER SYSTEM - DATABASE SETUP
echo ======================================
echo.

REM Set MySQL path (Laragon - update version if needed)
set MYSQL_PATH=C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin
set MYSQL=%MYSQL_PATH%\mysql.exe

REM Check if MySQL exists
if not exist "%MYSQL%" (
    echo ERROR: MySQL not found at %MYSQL%
    echo.
    echo Please update MYSQL_PATH in this script to match your MySQL installation.
    echo Common locations:
    echo   - C:\laragon\bin\mysql\mysql-8.4.3-winx64\bin
    echo   - C:\xampp\mysql\bin
    echo   - C:\Program Files\MySQL\MySQL Server 8.0\bin
    pause
    exit /b 1
)

echo Found MySQL at: %MYSQL%
echo.

REM MySQL connection settings (from .env)
set DB_HOST=localhost
set DB_PORT=3306
set DB_USER=root
set DB_PASSWORD=
set DB_NAME=super_lawyer

echo Step 1: Creating database '%DB_NAME%'...
"%MYSQL%" -h %DB_HOST% -P %DB_PORT% -u %DB_USER% -e "CREATE DATABASE IF NOT EXISTS %DB_NAME% CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if %errorlevel% neq 0 (
    echo ERROR: Failed to create database
    pause
    exit /b 1
)
echo ✓ Database created successfully
echo.

echo Step 2: Running schema.sql...
"%MYSQL%" -h %DB_HOST% -P %DB_PORT% -u %DB_USER% %DB_NAME% < database\schema.sql
if %errorlevel% neq 0 (
    echo ERROR: Failed to run schema.sql
    pause
    exit /b 1
)
echo ✓ Schema created successfully
echo.

echo Step 3: Running seed.sql...
"%MYSQL%" -h %DB_HOST% -P %DB_PORT% -u %DB_USER% %DB_NAME% < database\seed.sql
if %errorlevel% neq 0 (
    echo ERROR: Failed to run seed.sql
    pause
    exit /b 1
)
echo ✓ Seed data inserted successfully
echo.

echo ======================================
echo DATABASE SETUP COMPLETED!
echo ======================================
echo.
echo Database Name: %DB_NAME%
echo Tables Created: 16
echo Sample Data: 2 companies, 27 users, 25 files
echo.
echo Login credentials (all users):
echo   Password: SuperLawyer@2025!
echo.
echo Sample logins:
echo   SuperAdmin: superadmin@rubix.com / SuperLawyer@2025!
echo   Admin:      admin@rubix.com / SuperLawyer@2025!
echo   Manager:    manager.convey@rubix.com / SuperLawyer@2025!
echo   PIC:        pic.convey@rubix.com / SuperLawyer@2025!
echo.
echo Next step: Run 'npm run dev' to start the application
echo.
pause
