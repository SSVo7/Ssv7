// Behaviour checks for the five artifact pages in /artifacts, in headless Chromium (iPhone 13 profile).
// Usage: node cortex/tests/artifacts.e2e.cjs      (needs Playwright; the teaser also needs network for React from cdnjs)
const { chromium, devices } = require('playwright');
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', '..', 'artifacts');
const results = [];
const errors = [];
const check = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);

function wrap(file) {
  const src = fs.readFileSync(path.join(DIR, file), 'utf8');
  const out = path.join(require('os').tmpdir(), 'wrapped-' + file);
  fs.writeFileSync(out, '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>' + src + '</body></html>');
  return 'file://' + out;
}

(async () => {
  const browser = await chromium.launch();
  async function open(file) {
    const ctx = await browser.newContext({ ...devices['iPhone 13'] });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(file + ': ' + String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(file + ': ' + m.text()); });
    await page.goto(wrap(file));
    return page;
  }
  const noOverflow = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

  // ---- sales demo ----
  let p = await open('sales-demo.html');
  await p.click('#btn-package'); await p.click('#btn-trainee'); await p.click('#btn-mini');
  check('sales-demo: 15,000 + 60 + 500 = 15,560 and 7 trainees', (await p.locator('#revenue').innerText()) === '١٥٬٥٦٠' && (await p.locator('#trainees').innerText()) === '٧');
  check('sales-demo: no horizontal overflow', await noOverflow(p));

  // ---- letters ----
  p = await open('letters-generator.html');
  await p.click('#gen-all');
  const blank = await p.locator('#out').innerText();
  check('letters: blank run shows placeholders, invents nothing', blank.includes('[اكتب: اسم المُرسِل]') && blank.includes('[اكتب: المبلغ]') && (await p.locator('#out .card').count()) === 4);
  await p.fill('#f-sender', 'شركة المثال'); await p.fill('#f-recipient', 'الجهة'); await p.fill('#f-program', 'برنامج');
  await p.fill('#f-amount', '200000'); await p.fill('#f-purpose', 'غرض'); await p.fill('#f-person', 'أحمد'); await p.fill('#f-contact', 'a@example.com');
  await p.fill('#f-basis', 'عقد ١'); await p.fill('#f-delegate', 'خالد'); await p.fill('#f-scope', 'متابعة'); await p.fill('#f-from', '2026-12-10'); await p.fill('#f-to', '2027-12-09');
  await p.click('#gen-all');
  const full = await p.locator('#out').innerText();
  check('letters: complete data leaves no placeholders and formats the amount', !full.includes('[اكتب:') && full.includes('٢٠٠٬٠٠٠'));
  await p.click('#tab-tasks'); await p.click('#t-preset');
  check('letters: 8 preset tasks', (await p.locator('.task').count()) === 8);
  check('letters: no horizontal overflow', await noOverflow(p));

  // ---- idea lab ----
  p = await open('idea-lab.html');
  check('lab: spec has 9 sections', (await p.locator('#spec-sections .sec').count()) === 9);
  const m = await p.evaluate(() => {
    const L = window.__lab, a = L.evaluate(0.03, 200, 42), b = L.evaluate(0.3, 200, 42);
    return { s0: a.sens, p0: a.spec, p3: b.spec };
  });
  check(`lab: ECG sim at low noise sens ${(m.s0 * 100).toFixed(1)}% spec ${(m.p0 * 100).toFixed(1)}% (guard: sens>=0.85, spec>=0.95)`, m.s0 >= 0.85 && m.p0 >= 0.95);
  check('lab: ECG sim never claims perfect sensitivity, and degrades with noise', m.s0 < 1 && m.p3 < 0.9);
  await p.click('#tab-ecg');
  check('lab: medical warning banner present', (await p.locator('#pane-ecg .banner').innerText()).includes('ليست جهازاً طبياً'));
  await p.click('#tab-img'); await p.click('#i-demo'); await p.waitForTimeout(400);
  const m0 = parseFloat(await p.locator('#i-m0').innerText()), m1 = parseFloat(await p.locator('#i-m1').innerText());
  check(`lab: image enhancement brightens a dark image (${m0.toFixed(1)} -> ${m1.toFixed(1)})`, m1 > m0 * 3);
  check('lab: image tab says it is not real night vision', (await p.locator('#pane-img .banner').innerText()).includes('وليس رؤية ليلية حقيقية'));
  const dataUrl = await p.evaluate(() => document.getElementById('i-before').toDataURL('image/png'));
  await p.setInputFiles('#i-file', { name: 'dark.png', mimeType: 'image/png', buffer: Buffer.from(dataUrl.split(',')[1], 'base64') });
  await p.waitForTimeout(500);
  check('lab: uploading a file works', (await p.getAttribute('#i-after', 'src')).startsWith('data:image/png'));
  check('lab: no horizontal overflow', await noOverflow(p));

  // ---- teaser (React from cdnjs: needs network) ----
  p = await open('chatnow-teaser.html');
  await p.waitForSelector('h1.head', { timeout: 15000 }).catch(() => {});
  check('teaser: renders the headline', (await p.locator('h1.head').count()) === 1);
  await p.getByRole('button', { name: 'Save' }).click();
  check('teaser: Save with no title shows an error', (await p.locator('p[role=alert]').count()) === 1);
  await p.getByRole('button', { name: 'العربية' }).first().click();
  check('teaser: Arabic switches the page to RTL', (await p.evaluate(() => document.querySelector('.wrap').getAttribute('dir'))) === 'rtl');
  check('teaser: no horizontal overflow', await noOverflow(p));


  // ---- fraud-awareness teaser ----
  p = await open('fraud-guard-teaser.html');
  await p.click('#start');
  check('fraud: answers are not shown while answering', !(await p.locator('body').innerText()).includes('الصحيح:'));
  check('fraud: next is disabled until an option is chosen', await p.locator('#next').isDisabled());
  await p.locator('#opts .opt').nth(1).click(); await p.click('#next');
  await p.locator('#opts .opt').nth(1).click(); await p.click('#next');
  check('fraud: still no answers after the second scenario', !(await p.locator('body').innerText()).includes('الصحيح:') && (await p.locator('#result').isHidden()));
  await p.locator('#opts .opt').nth(2).click(); await p.click('#next');
  const done = await p.locator('#result').innerText();
  check('fraud: after the third, score 3/3 and explanations open', done.includes('٣ / ٣') && done.includes('الصحيح:') && done.includes('الرمز'));
  await p.click('#again'); await p.click('#start');
  for (let k = 0; k < 3; k++) { await p.locator('#opts .opt').nth(0).click(); await p.click('#next'); }
  check('fraud: all-wrong picks score 0/3 and say which was wrong', (await p.locator('#result').innerText()).includes('٠ / ٣') && (await p.locator('#result .res .no').count()) >= 1);
  await p.setInputFiles('#vfile', { name: 't.mp4', mimeType: 'video/mp4', buffer: Buffer.from('not a real video') });
  check('fraud: chosen video is attached locally (blob URL, not uploaded)', (await p.locator('#vbox video').getAttribute('src')).startsWith('blob:'));
  check('fraud: uses CSS 3D (perspective) and no canvas/WebGL', (await p.evaluate(() => getComputedStyle(document.querySelector('.stage')).perspective)) !== 'none' && (await p.locator('canvas').count()) === 0);
  check('fraud: no horizontal overflow', await noOverflow(p));
  const rctx = await browser.newContext({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
  const rp = await rctx.newPage(); await rp.goto(wrap('fraud-guard-teaser.html'));
  const box = await rp.locator('#holo-quiz').boundingBox();
  await rp.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.9);
  check('fraud: tilt is off under reduced motion', (await rp.evaluate(() => document.getElementById('holo-quiz').style.getPropertyValue('--ry'))) === '');
  await rctx.close();


  // ---- four-view hologram converter ----
  p = await open('four-view-hologram.html');
  await p.waitForTimeout(400);
  const scan = () => p.evaluate(() => {
    const cv = document.getElementById('cv'), g = cv.getContext('2d'), S = cv.width, out = {};
    const R = { top: [0.3 * S, 0, 0.7 * S, 0.45 * S], bottom: [0.3 * S, 0.55 * S, 0.7 * S, S], left: [0, 0.3 * S, 0.45 * S, 0.7 * S], right: [0.55 * S, 0.3 * S, S, 0.7 * S] };
    const px = g.getImageData(0, 0, S, S).data;
    for (const k of Object.keys(R)) {
      const [x0, y0, x1, y1] = R[k].map(Math.round); let n = 0, lit = 0, rx = 0, ry = 0, rn = 0, bx = 0, by = 0, bn = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * S + x) * 4, r = px[i], gg = px[i + 1], b = px[i + 2]; n++;
        if (r + gg + b > 60) lit++; if (r > 200 && gg < 90 && b < 90) { rx += x; ry += y; rn++; } if (b > 200 && r < 90 && gg < 90) { bx += x; by += y; bn++; } }
      out[k] = { lit: lit / n, red: rn ? [rx / rn, ry / rn] : null, blue: bn ? [bx / bn, by / bn] : null };
    }
    const c = S >> 1, ci = (c * S + c) * 4; out.centre = px[ci] + px[ci + 1] + px[ci + 2]; return out;
  });
  let d = await scan();
  check('hologram: demo object appears in all four copies', ['top', 'bottom', 'left', 'right'].every((k) => d[k].lit > 0.02));
  check('hologram: centre stays black (nothing under the pyramid tip)', d.centre < 30);
  const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 200, 200);
    g.fillStyle = '#f00'; g.beginPath(); g.arc(100, 30, 18, 0, 6.3); g.fill(); g.fillStyle = '#00f'; g.beginPath(); g.arc(100, 170, 18, 0, 6.3); g.fill(); return c.toDataURL('image/png'); });
  await p.setInputFiles('#file', { name: 'marker.png', mimeType: 'image/png', buffer: Buffer.from(png.split(',')[1], 'base64') });
  await p.waitForTimeout(500); d = await scan();
  const up = d.top.red && d.bottom.red && d.left.red && d.right.red;
  check('hologram: marker image shows in all four copies', !!up && !!(d.top.blue && d.bottom.blue && d.left.blue && d.right.blue));
  check('hologram: the top of every copy points outward (red farther out than blue)',
    d.top.red[1] < d.top.blue[1] && d.bottom.red[1] > d.bottom.blue[1] && d.left.red[0] < d.left.blue[0] && d.right.red[0] > d.right.blue[0]);
  await p.click('#flip'); await p.waitForTimeout(300); d = await scan();
  check('hologram: flip makes every copy point inward',
    d.top.red[1] > d.top.blue[1] && d.bottom.red[1] < d.bottom.blue[1] && d.left.red[0] > d.left.blue[0] && d.right.red[0] < d.right.blue[0]);
  await p.click('#go'); await p.waitForTimeout(200);
  check('hologram: fullscreen hides the controls', (await p.locator('.card').first().isHidden()) && (await p.locator('#stagebox.full').count()) === 1);
  await p.click('#stagebox'); await p.waitForTimeout(100);
  check('hologram: tap leaves fullscreen', (await p.locator('.card').first().isVisible()) && (await p.locator('#stagebox.full').count()) === 0);
  check('hologram: no horizontal overflow, no WebGL', (await noOverflow(p)) && !(await p.evaluate(() => !!document.createElement('canvas').getContext && !!document.getElementById('cv').getContext('webgl'))));

  await browser.close();
  console.log(results.join('\n'));
  console.log('console/page errors:', JSON.stringify(errors));
  process.exit(results.some((r) => r.startsWith('FAIL')) || errors.length ? 1 : 0);
})();
