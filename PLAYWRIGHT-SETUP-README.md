# 🧪 Playwright Setup & Parallel Execution Guide


---

## 📌 Purpose
This document explains:
- How to set up the local environment for Playwright
- Playwright configuration details (screenshots, video, trace)
- How to run **two parallel instances** of `demoscriptforjob.spec.js` for demo or concurrency testing

---

## ✅ Prerequisites

Ensure the following are installed and available:

- **Node.js** (v18+ recommended)
- **npm**
- **Windows PowerShell**
- Network access to **Oracle HCM demo endpoints** used by the tests

---

## 1️⃣ Install Repository Dependencies

Open **PowerShell** in the repository root and run:

```powershell
npm install
```

Install Playwright browsers:

```powershell
npx playwright install
```

---

## 2️⃣ Playwright Configuration Files

###  `playwright.config.js` (Dev / Debug Friendly)

Used for local debugging and development.

**Key settings:**
- `headless: false` → runs browser in UI mode
- `slowMo` enabled → easier step-by-step debugging
- Screenshots:
```js
screenshot: 'on'
```
(captures screenshots on both pass & fail)

- Video:
```js
video: 'retain-on-failure'
```

- Trace:
```js
trace: 'on-first-retry'
```

---

###  `playwright.parallel.config.js` (Fast / Parallel Runs)

Optimized for speed and parallel execution.

**Key settings:**
- `headless: true`
- `video: 'off'`
- `screenshot: 'off'`
- `workers: 4` (can be overridden via CLI)

 You can modify these values inside the `use` block if needed.

---

## 3️⃣ Run a Single Test (Recommended for Debugging)

###  Run using default (dev) config
```powershell
npx playwright test tests/demoscriptforjob.spec.js
```

###  Run using parallel config (headless)
```powershell
npx playwright test tests/demoscriptforjob.spec.js --config=playwright.parallel.config.js
```

---

## 4️⃣ Run Two Parallel Instances of the Same Spec (Demo Use-Case)

An npm script is already configured to run **two independent Playwright processes** simultaneously.

###  Script Name
```
test:demo-parallel
```

###  Run the script
```powershell
npm run test:demo-parallel
```

###  What this does
- Uses `concurrently --kill-others=false`
- Launches **two separate Playwright processes**
- Each process runs:
```
tests/demoscriptforjob.spec.js
```
- Prevents Playwright from deduplicating the same spec
- Ideal for:
  - Demo purposes
  - Simulating two simultaneous users
  - Verifying concurrency behavior

---

## 5️⃣ Screenshots, Video & Trace Artifacts

###  Where artifacts are stored
- **Failing test artifacts:**
```
test-results/
```
- **HTML report:**
```
playwright-report/
```

###  Open the latest HTML report
```powershell
npx playwright show-report
```

###  Screenshots
- Screenshots are automatically attached using:
```js
test.info().attach(...)
```
- Helper method: `attachScreenshot`
- Refer to:
```
tests/demoscriptforjob.spec.js
```

---

## 6️⃣ Example Full Local Workflow

### Step 1: Install dependencies
```powershell
npm install
npx playwright install
```

### Step 2: Start backend (optional – required for email flows)
```powershell
npm run server
```

### Step 3: Run two parallel demo instances
```powershell
npm run test:demo-parallel
```

### Step 4: View test report
```powershell
npx playwright show-report
```

---

## Notes & Tips
- Use **single-spec runs** for debugging
- Use **parallel config** for speed
- Use **demo-parallel script** when showcasing concurrency
- Adjust `workers`, `video`, or `screenshot` settings directly in config files as needed
