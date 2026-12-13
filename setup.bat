@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 22.12 or newer from nodejs.org & pause & exit /b 1)
where npm >nul 2>&1 || (echo npm not found. Reinstall Node.js with npm. & pause & exit /b 1)
call npm install || goto :failed
call npm run build || goto :failed
node server/scripts/configure.js || goto :failed
echo.
echo Setup complete. Configure MONGODB_URI in .env, then run seed.bat.
echo Configure AI_API_KEY and AI_MODEL in .env to enable Nova AI.
echo Start MongoDB before running start.bat.
pause
exit /b 0
:failed
echo Setup failed. Review the error above and README.md.
pause
exit /b 1
