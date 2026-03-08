Start-Process "npx" -ArgumentList 'http-server','test-ui','-p','8080'
Start-Process "python" -ArgumentList '-m','ai_stub.app'
Write-Host "Started http-server and AI stub. Run Playwright tests with: npx playwright test tests/timecard.spec.js --project=chromium"