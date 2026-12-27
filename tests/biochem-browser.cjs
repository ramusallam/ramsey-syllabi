// Run with Playwright on NODE_PATH and Chrome installed.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://**', route => route.abort());
    await page.goto(pathToFileURL(resolve(__dirname, '../index.html')).href + '#biochem');
    const panel = page.locator('#panel-biochem:visible');
    assert.equal(await panel.locator('.learning-outcome:not(.pending)').count(), 8);
    assert.equal(await panel.locator('.learning-outcome.pending').count(), 1);
    assert.deepEqual(await panel.locator('.syllabus-dl dd').allTextContents(), ['80%', '10%', '10%']);
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.setViewportSize({ width: 375, height: 844 });
    await page.waitForFunction(() => {
      const tab = document.querySelector('#tab-biochem');
      const label = tab.getBoundingClientRect();
      const strip = tab.parentElement.getBoundingClientRect();
      return label.left >= strip.left && label.right <= strip.right;
    }, null, { timeout: 2000 });
    assert.ok(await page.evaluate(() => scrollY > 0 && document.body.scrollWidth <= innerWidth));
    await page.emulateMedia({ media: 'print' });
    const breaks = await panel.evaluate(el => ['.learning-section', '.learning-unit']
      .map(selector => getComputedStyle(el.querySelector(selector)).breakInside));
    assert.deepEqual(breaks, ['auto', 'avoid']);
    assert.deepEqual(errors, []);
    console.log('Biochemistry browser checks passed');
  } finally {
    await browser.close();
  }
})();
