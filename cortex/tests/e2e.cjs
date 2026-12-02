// End-to-end check of the PWA in headless Chromium. Usage: node tests/e2e.cjs <base-url> <screenshot-dir>
const { chromium, devices } = require('playwright');
const base = process.argv[2];
const shots = process.argv[3];
const viewShot = async (p, name) => p.screenshot({ path: `${shots}/${name}` });
const results = [];
const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);

(async () => {
  const browser = await chromium.launch();
  const errors = [];

  // Functional checks (service worker blocked so request mocks are reliable)
  const ctx = await browser.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + '/');
  const chip = () => page.locator('#chip').innerText();
  const body = () => page.locator('#result-body').innerText();
  const run = async (text) => { await page.fill('#cmd', text); await page.click('#doit'); };

  check('RTL Arabic by default', (await page.getAttribute('html', 'dir')) === 'rtl' && (await page.locator('#doit').innerText()) === 'افعلها');
  check('no horizontal overflow at phone width', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  check('six quick actions', (await page.locator('.qa').count()) === 6);
  await viewShot(page, 'home-ar.png');

  await run('احسب ٢+٣×٤');
  check('arithmetic is LOCAL', (await chip()) === 'LOCAL' && /١٤|14/.test(await body()));
  await run('ضريبة 1000');
  check('VAT 15% is LOCAL', /١٥٠|150/.test(await body()));
  await run('هويتي 1023456789');
  check('national ID is BLOCKED', (await chip()) === 'BLOCKED');

  await page.click('[data-qa="task"]');
  check('quick action pre-fills the command', (await page.inputValue('#cmd')) === 'مهمة: ');
  await page.fill('#cmd', 'مهمة: جرد أجهزة التعقيم');
  await page.click('#doit');
  await viewShot(page, 'approval-ar.png');
  check('task needs approval', (await chip()) === 'NEEDS APPROVAL' && (await page.isVisible('#approve')));
  await page.click('#approve');
  check('task added after approval', (await chip()) === 'DONE' && (await page.locator('#tasks').innerText()).includes('جرد أجهزة التعقيم'));

  await run('ما معنى تعقيم؟');
  check('AI request shows model and cost before sending', (await chip()) === 'NEEDS APPROVAL' && (await body()).includes('claude-haiku-5-5'));
  await page.click('#approve');
  check('without a server nothing is sent', (await chip()) === 'BLOCKED');

  // Configure a server and mock it
  let calls = 0;
  await page.route('**/api/route', async (route) => { calls++; await route.fulfill({ json: { status: 'DONE', tier: 'low', model: 'claude-haiku-5-5', text: 'إجابة تجريبية' } }); });
  await page.click('[data-qa="settings"]');
  await page.fill('#api-base', base);
  await page.click('#sheet .btn.primary');
  await page.click('#sheet button[value="close"]');
  await run('ما معنى تعقيم؟');
  await page.click('#approve');
  await page.waitForFunction(() => document.querySelector('#chip').textContent === 'DONE');
  check('approved AI call returns DONE', (await body()) === 'إجابة تجريبية' && calls === 1);
  await run('ما معنى تعقيم؟');
  check('repeat is CACHED with no second call', (await chip()) === 'CACHED' && calls === 1);

  await page.click('[data-qa="files"]');
  check('files sheet says upload is not enabled', (await page.locator('#sheet-body').innerText()).includes('غير مفعّل'));
  await page.click('#sheet button[value="close"]');

  await page.click('[data-qa="settings"]');
  check('activity log records actions without command text', !(await page.locator('.audit').innerText()).includes('تعقيم'));
  await page.click('#verify-seal');
  await page.waitForFunction(() => document.querySelector('#seal-result').textContent.length > 0);
  check('sealed log verifies as intact', (await page.locator('#seal-result').innerText()).includes('سليم'));
  await page.screenshot({ path: `${shots}/settings-ar.png` });
  await page.click('#sheet button[value="close"]');

  await page.evaluate(() => {
    const k = 'ss707.cortex.v1';
    const st = JSON.parse(localStorage.getItem(k));
    st.audit[1].status = 'DONE-EDITED';
    localStorage.setItem(k, JSON.stringify(st));
  });
  await page.reload();
  await page.click('[data-qa="settings"]');
  await page.click('#verify-seal');
  await page.waitForFunction(() => document.querySelector('#seal-result').textContent.length > 0);
  check('editing the stored log is detected', (await page.locator('#seal-result').innerText()).includes('معدّل'));
  await page.click('#sheet button[value="close"]');

  await page.click('#lang');
  check('English switches to LTR', (await page.getAttribute('html', 'dir')) === 'ltr' && (await page.locator('#doit').innerText()) === 'Do it');
  await page.screenshot({ path: `${shots}/home-en.png`, fullPage: true });
  await ctx.close();

  // Offline: service worker on
  const ctx2 = await browser.newContext({ ...devices['iPhone 13'] });
  const p2 = await ctx2.newPage();
  p2.on('pageerror', (e) => errors.push(String(e)));
  await p2.goto(base + '/');
  await p2.evaluate(async () => { await navigator.serviceWorker.ready; });
  await p2.reload();
  await p2.evaluate(async () => { await navigator.serviceWorker.ready; });
  await ctx2.setOffline(true);
  await p2.reload();
  check('works offline after first visit', (await p2.locator('.brand').innerText()) === 'SS.707 CORTEX' && (await p2.locator('.qa').count()) === 6);
  await ctx2.close();

  console.log(results.join('\n'));
  console.log('errors', JSON.stringify(errors));
  await browser.close();
  process.exit(results.some((r) => r.startsWith('FAIL')) || errors.length ? 1 : 0);
})();
