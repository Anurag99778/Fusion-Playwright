@echo off

echo ===============================
echo Running Playwright Tests...
echo ===============================

call npx playwright test

echo.
echo ===============================
echo Generating Allure Report...
echo ===============================

call npm run report:allure:generate

echo.
echo ===============================
echo Starting Allure Report...
echo ===============================

start "" cmd /k "cd /d %cd% && npm run report:allure"

echo.
echo ===============================
echo Starting Playwright HTML Report...
echo ===============================

start "" cmd /k "cd /d %cd% && npx playwright show-report --port 9323"

echo.
echo =====================================
echo Reports are running in new windows.
echo =====================================

pause
