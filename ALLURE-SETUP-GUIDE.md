# Allure Reporting Setup Guide

This document explains how to set up and use Allure reporting with your Playwright tests.

## What is Allure?

Allure is a powerful test reporting framework that provides:
- ✅ Beautiful, interactive HTML reports
- ✅ Test categorization and filtering
- ✅ Timeline view of test execution
- ✅ Failed test analysis with attachments
- ✅ Test history and trends
- ✅ Better visualization than standard Playwright HTML reports

## Installation

Dependencies have already been added to `package.json`:
- `@playwright/test-allure-reporter` — Playwright Allure integration
- `allure-commandline` — CLI tool to generate and view Allure reports

Install all dependencies:
```powershell
npm install
```

## Configuration

The Playwright configs have been updated to include Allure reporter:

**`playwright.config.js`** and **`playwright.parallel.config.js`**:
```javascript
reporter: [
  ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ['@playwright/test-allure-reporter', { outputFolder: 'allure-results' }],
  ['list']
]
```

This means:
- Playwright HTML reports go to `playwright-report/`
- Allure test data goes to `allure-results/`
- Console output is logged to `list`

## Running Tests and Generating Reports

### Single test run:
```powershell
npx playwright test tests/test.spec.js
```

### Parallel test run:
```powershell
npm run test:demo-parallel
```

### Run and generate Allure report:
```powershell
npx playwright test tests/demoscriptforjob.spec.js
npm run report:allure:generate
npm run report:allure
```

## Viewing Reports

### View Playwright HTML Report:
```powershell
npm run report:html
# or
npx playwright show-report
```

### Generate and View Allure Report:
```powershell
# Step 1: Generate the Allure report from test results
npm run report:allure:generate

# Step 2: Open the Allure report in your browser
npm run report:allure
```

Alternatively, in one command:
```powershell
allure generate allure-results --clean -o allure-report; allure open allure-report
```

## Complete Workflow Example

Run tests and view both reports:

```powershell
# 1. Run tests (generates test results and Allure data)
npm run test:demo-parallel

# 2. Generate Allure report
npm run report:allure:generate

# 3. Open Allure report in browser
npm run report:allure

# 4. (Optional) View Playwright report
npm run report:html
```

## Allure Report Features

Once the Allure report is open, you can:

1. **Overview** — See test execution summary (passed, failed, skipped, etc.)
2. **Tests** — View individual test cases with detailed logs and attachments
3. **Suites** — Filter and organize tests by spec file and describe blocks
4. **Failures** — See failed tests with screenshots, videos, and error logs
5. **Timeline** — View test execution order and duration
6. **Categories** — Custom test categorization and filtering
7. **Trends** — Track test results over multiple runs

## Clearing Old Results

To clear old test results before running new tests:

```powershell
# Remove old Allure results
Remove-Item -Path allure-results -Recurse -Force

# Then run tests
npx playwright test tests/demoscriptforjob.spec.js
npm run report:allure:generate
npm run report:allure
```

Or use the `--clean` flag in the generate command (already included in the npm script).

## CI/CD Integration

For CI/CD pipelines (GitHub Actions, Jenkins, etc.):

```yaml
# Example GitHub Actions workflow
- name: Run Playwright tests
  run: npx playwright test

- name: Generate Allure report
  run: npm run report:allure:generate
  if: always()

- name: Upload Allure report
  uses: actions/upload-artifact@v3
  if: always()
  with:
    name: allure-report
    path: allure-report
```

## Troubleshooting

**`allure: command not found`**
- Ensure `allure-commandline` is installed: `npm install`
- Or use full path: `npx allure open allure-results`

**No test data in Allure report**
- Check that `allure-results/` folder exists after test run
- Ensure reporter is enabled in `playwright.config.js`
- Run: `npm run report:allure:generate` to create the HTML report

**Port already in use**
- Allure uses port 4040 by default
- If busy, it will use the next available port
- Check console output for the actual URL

**Empty report after tests**
- Delete `allure-results/` and `allure-report/` folders
- Re-run tests
- Regenerate: `npm run report:allure:generate`

## Commands Summary

| Command | What it does |
|---------|-------------|
| `npm install` | Install all dependencies including Allure |
| `npx playwright test` | Run all tests |
| `npm run test:demo-parallel` | Run two parallel instances of demo test |
| `npm run report:html` | Open Playwright HTML report |
| `npm run report:allure:generate` | Generate Allure report from test results |
| `npm run report:allure` | Open Allure report in browser |

## Next Steps

1. Install dependencies: `npm install`
2. Run a test: `npm run test:demo-parallel`
3. Generate Allure report: `npm run report:allure:generate`
4. View report: `npm run report:allure`

Enjoy detailed test reporting! 📊
