import { test, expect } from '@playwright/test';

test.setTimeout(1450000);

test('Oracle HCM – Create Job Requisition (Redwood SAFE)', async ({ page }) => {

/* =====================================================
   1. LOGIN (UPDATED – ORACLE IDCS)
   ===================================================== */

await page.goto(
  'https://fa-eubg-test-saasfademo1.ds-fa.oraclepdemos.com/',
  { waitUntil: 'domcontentloaded' }
);

// Username
await page.getByRole('textbox', { name: 'Username' })
  .waitFor({ state: 'visible', timeout: 180000 });
await page.getByRole('textbox', { name: 'Username' })
  .fill('wendy.flynn');

// Password
await page.getByRole('textbox', { name: 'Password' })
  .waitFor({ state: 'visible', timeout: 180000 });
await page.getByRole('textbox', { name: 'Password' })
  .fill('Welcome@123');

// Login / Next
await page.getByRole('button', { name: /next/i }).click();

// Wait till Oracle Fusion Home loads
await page.waitForSelector('a:has-text("Home")', { timeout: 180000 });

console.log('✅ Logged in via IDCS successfully');
logStep('Logged in successfully via Oracle IDCS');



  /* =====================================================
     2. NAVIGATE TO REDWOOD CREATE PAGE
     ===================================================== */
  await page.goto(
    'https://fa-eubg-test-saasfademo1.ds-fa.oraclepdemos.com/fscmUI/redwood/recruiting-hiring/requisition/create',
    { waitUntil: 'domcontentloaded' }
  );

  await attachScreenshot(page, 'Create Requisition page loaded');
  
  logStep('Create Requisition page loaded');
  console.log('✅ Requisition Create page loaded');

  /* =====================================================
     3. WAIT FOR WIZARD TO BE INTERACTIVE
     ===================================================== */
  await page.waitForFunction(() => {
    const inputs = Array.from(document.querySelectorAll('input'));
    return inputs.some(
      i => i.offsetParent !== null && !i.disabled && !i.readOnly
    );
  }, { timeout: 180000 });

  console.log(' Wizard is interactive');

  /* =====================================================
     4. CREATE REQUISITION USING → JOB
     ===================================================== */
  await selectRedwoodSelectSingle(
    page,
    'Create Requisition Using',
    'Job',
    'Job'
  );

  /* =====================================================
     5. JOB → ACCOUNT EXECUTIVE
     ===================================================== */
  await selectRedwoodSelectSingle(
    page,
    'Job',
    'Account Executive'
  );

  await attachScreenshot(page, 'Create first page');
  logStep('Create first page screenshot taken');
  await clickContinue(page);
  await attachScreenshot(page, 'After Continue – Job Selection');

  await page.getByRole('heading', { name: /basic info/i })
    .waitFor({ state: 'visible', timeout: 180000 });

  console.log('✅ Basic Info page loaded');
    await page.waitForTimeout(15000);
  logStep('Basic Info page loaded');
  await clickContinue(page);
  await attachScreenshot(page, 'After Continue – Basic Info');


  
  /* =====================================================
     6. HIRING MANAGER & RECRUITER
     ===================================================== */
  await selectRedwoodSelectSingle(
    page,
    'Hiring Manager',
    'Wendy Flynn',
    'Recruiter'
  );

  await selectRedwoodSelectSingle(
    page,
    'Recruiter',
    'Conrad Recruiter'
  );

  await clickContinue(page);
  await attachScreenshot(page, 'After Continue – Hiring Manager & Recruiter');
  logStep('Hiring Manager & Recruiter page done');

  await page.getByRole('heading', { name: /requisition structure/i })
    .waitFor({ state: 'visible', timeout: 180000 });

  console.log('✅ requisition structure');

  await selectRedwoodSelectSingle(
    page,
    'Recruiting Type',
    'Professional'
  );

  await clickContinue(page);
  await attachScreenshot(page, 'After Continue – Requisition Structure');
  logStep('Requisition Structure page done');



//   /* =====================================================
  //   8. DETAILS (WAIT FULL RENDER BEFORE CONTINUE)
  await page.getByRole('heading', { name: /details/i }).waitFor();
//   await waitForRedwoodPageFullyRendered(page);
  console.log('⏳ Waiting for Details page to fully render');

//   // 🔒 Wait until ALL spinners are gone
//   await page.waitForFunction(() => {
//     return !document.querySelector('.oj-progress-spinner') &&
//            !document.querySelector('[aria-busy="true"]');
//   }, { timeout: 180000 });

  // 🧍 Human-like stabilization wait
  await page.waitForTimeout(15000);
  await attachScreenshot(page, 'After Continue – details');
  logStep('Details page fully rendered');
 await clickContinue(page);
 
    console.log('✅ details');


  await page.getByRole('heading', { name: /work requirements/i })
    .waitFor({ state: 'visible', timeout: 180000 });

  console.log(' work requirements');
  
console.log('Work Requirements heading visible');

/* =====================================================
   WAIT FOR A REAL DROPDOWN TO APPEAR
   ===================================================== */

// Wait for the dropdown label
const workReqLabel = page.locator(
  'oj-label label',
  { hasText: 'Travel Required' }  
).first();

    await workReqLabel.waitFor({ state: 'visible', timeout: 180000 });

   await page.waitForTimeout(10000);
   await attachScreenshot(page, 'After Continue – work requirements');
   logStep('Work Requirements page done');
  await clickContinue(page);


  await page.getByRole('heading', { name: /posting description/i })
    .waitFor({ state: 'visible', timeout: 180000 });

  console.log('✅ posting description');
   await attachScreenshot(page, 'After Continue – posting description');
    logStep('Posting Description page done');
   await page.waitForTimeout(15000);
  await clickContinue(page);

//   await page.getByRole('heading', { name: /skills/i })
//     .waitFor({ state: 'visible', timeout: 180000 });
//  await attachScreenshot(page, 'After Continue – skills');
//      await page.waitForTimeout(15000);

//   console.log('✅ skills');
//   await clickContinue(page);

  await page.getByRole('heading', { name: /offer info/i })
    .waitFor({ state: 'visible', timeout: 180000 });

  console.log('✅ offer info');
  await attachScreenshot(page, 'After Continue – offer info');
    logStep('Offer Info page done');
   await page.waitForTimeout(15000);
  await clickContinue(page);

//   await page.getByRole('heading', { name: /estimated time to hire/i })
//     .waitFor({ state: 'visible', timeout: 180000 });

//   console.log('✅ estimated time to hire');
//     await attachScreenshot(page, 'After Continue – estimated time to hire');
//    await page.waitForTimeout(15000);
//   await clickContinue(page);

   await page.getByRole('heading', { name: /attachments/i })
    .waitFor({ state: 'visible', timeout: 180000 });

  console.log('✅ attachments');
    await attachScreenshot(page, 'After Continue – attachments');
    logStep('Attachments page done');
   await page.waitForTimeout(15000);
  await clickContinue(page);


  await page.getByRole('heading', { name: /configuration/i })
    .waitFor({ state: 'visible', timeout: 180000 });
    
  /* =====================================================
     9. CANDIDATE SELECTION
     ===================================================== */
  await selectRedwoodSelectSingle(
    page,
    'Candidate Selection Process',
    'Supremo Candidate Selection Process',
    'External Application Flow'
  );

  await selectRedwoodSelectSingle(
    page,
    'External Application Flow',
    'External Apply Flow Simplified'
  );
 await attachScreenshot(page, 'After continue – configuration');
  logStep('Configuration page done');
  await clickContinue(page);

   await page.getByRole('heading', { name: /prescreening questions/i })
    .waitFor({ state: 'visible', timeout: 180000 });

  console.log('✅ prescreening questions');
    await attachScreenshot(page, 'After continue – prescreening questions');
    logStep('Prescreening Questions page done');
   await page.waitForTimeout(18000);
  await clickContinue(page);


  /* =====================================================
     10. SUBMIT
     ===================================================== */

  await page.getByRole('heading', { name: /interview questionnaires/i })
    .waitFor({ state: 'visible', timeout: 180000 });
  console.log('✅ interview questionnaires');

  //new config added

   await page.waitForTimeout(18000);

   await attachScreenshot(page, 'After continue – interview questionnaires');
   await clickContinue(page);


  await page.getByRole('heading', { name: /background checks/i })
    .waitFor({ state: 'visible', timeout: 180000 });

  console.log('✅ background');
    await attachScreenshot(page, 'After continue – background');
    logStep('Background page done');

  await page.waitForTimeout(18000);
// ss

  await page.getByRole('button', { name: 'Submit' })
    .waitFor({ state: 'visible', timeout: 180000 });

  

  await page.getByRole('button', { name: 'Submit' }).click();
  await page.waitForTimeout(5000);

  await attachScreenshot(page, 'After Submit – Requisition Created');
  logStep('Job Requisition created successfully');
  console.log('🎉 Job Requisition created successfully');
});

/* =====================================================
   ================= REDWOOD HELPERS ===================
   ===================================================== */

async function selectRedwoodSelectSingle(page, labelText, value, nextLabelText) {

  const label = page.locator('oj-label label', { hasText: labelText }).first();
  await label.waitFor({ state: 'visible', timeout: 180000 });

  const selectSingle = label.locator('xpath=ancestor::oj-select-single').first();
  await selectSingle.waitFor({ state: 'attached', timeout: 180000 });

  const arrow = selectSingle.locator('.oj-searchselect-arrow').first();
  await arrow.waitFor({ state: 'visible', timeout: 180000 });

  await page.evaluate(el => {
    el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }, await arrow.elementHandle());

  const filterInput = selectSingle.locator(
    'oj-input-text.oj-searchselect-filter input'
  ).first();

  await filterInput.waitFor({ state: 'visible', timeout: 180000 });
  await filterInput.fill(value);

  await filterInput.press('Enter');
  await page.waitForTimeout(300);
  await filterInput.press('Enter');
  await page.waitForTimeout(300);
  await filterInput.press('Enter');
  await page.waitForTimeout(300);
   await filterInput.press('Enter');
  await page.waitForTimeout(300);

  if (
    labelText === 'Hiring Manager' ||
    labelText == 'Job' ||
    labelText === 'Recruiter' ||
    labelText === 'Recruiting Type' ||
    labelText === 'External Application Flow' ||
    labelText === 'Candidate Selection Process'
  ) {
    await filterInput.press('Enter');
    await page.waitForTimeout(300);
    await filterInput.press('Enter');
    await page.waitForTimeout(300);
    await filterInput.press('Enter');
    await page.waitForTimeout(300);
      await filterInput.press('Enter');
  await page.waitForTimeout(300);
    await filterInput.press('Enter');
  await page.waitForTimeout(300);
    await filterInput.press('Enter');
  await page.waitForTimeout(300);
   await filterInput.press('Enter');
  await page.waitForTimeout(300);
   await filterInput.press('Enter');
  await page.waitForTimeout(300);
   await filterInput.press('Enter');
  await page.waitForTimeout(300);
   await filterInput.press('Enter');
  await page.waitForTimeout(300);
  }

  const mainInput = selectSingle.locator('input[id$="|input"]').first();
  await expect(mainInput).toHaveValue(value, { timeout: 180000 });

  if (nextLabelText) {
    const nextLabel = page.locator('oj-label label', { hasText: nextLabelText }).first();
    await nextLabel.waitFor({ state: 'visible', timeout: 180000 });

    const nextSelect = nextLabel.locator('xpath=ancestor::oj-select-single').first();
    const nextInput = nextSelect.locator('input[id$="|input"]').first();
    await expect(nextInput).toBeEnabled({ timeout: 180000 });

    await filterInput.press('Enter');
    await page.waitForTimeout(300);
    await filterInput.press('Enter');
    await page.waitForTimeout(300);
  }
}

/**
 * Redwood-safe Continue button
 */
async function clickContinue(page) {

  const progressBtn = page.locator(
    'oj-c-progress-button[aria-label="Continue"], oj-c-progress-button:has-text("Continue")'
  ).first();

  await progressBtn.waitFor({ state: 'attached', timeout: 180000 });

  await page.evaluate(el => {
    el.dispatchEvent(new CustomEvent('ojAction', { bubbles: true }));
  }, await progressBtn.elementHandle());

  await page.waitForFunction(() => {
    const spinner = document.querySelector('.oj-progress-spinner');
    return !spinner;
  }, { timeout: 180000 });
}

async function attachScreenshot(page, name) {
  const screenshot = await page.screenshot({ fullPage: true });
  await test.info().attach(name, {
    body: screenshot,
    contentType: 'image/png'
  });
}



// async function waitForRedwoodPageFullyRendered(page) {

//   await page.waitForFunction(() =>
//     !document.querySelector('.oj-progress-spinner') &&
//     !document.querySelector('[aria-busy="true"]')
//   );

//   await page.evaluate(async () => {
//     // @ts-ignore
//     const bc = window.oj?.Context?.getPageContext()?.getBusyContext();
//     if (bc) await bc.whenReady();
//   });

//   await page.waitForTimeout(800);
// }



function logStep(message) {
  console.log(message); // visible in terminal

  test.info().attach(`Log: ${message}`, {
    body: Buffer.from(`✔ ${message}\n`),
    contentType: 'text/plain'
  });
}
