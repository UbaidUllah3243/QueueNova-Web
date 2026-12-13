@echo off
cd /d "%~dp0"
call npm run seed
if errorlevel 1 echo Seed failed. Check MongoDB connection, replica-set and .env configuration.
pause
