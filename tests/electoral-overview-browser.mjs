import { chromium } from '@playwright/test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const base = process.env.ELECTORAL_BASE_URL || 'http://localhost:3300/analisaprn2026';
const out = 'test-results/electoral-overview';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
const errors = [];
try {
  for (const width of [1440, 768, 390, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base);
    const explorer = page.locator('.centre-explorer');
    const ranking = page.locator('.centre-performance');
    await explorer.locator('canvas').waitFor();
    assert.equal(await page.locator('#overview-centre option').count(), 11);
    assert.equal(await ranking.locator('li').count(), 11);
    assert.match(await ranking.locator('li').first().innerText(), /6\.00%/);
    assert.equal(await ranking.locator('.centre-ranking-label').filter({ hasText: '*' }).count(), 2);
    const centres = await page.locator('#overview-centre option').evaluateAll(options => options.map(o => o.value));
    // Every centre must respond to every mode without losing counts or missing-data semantics.
    for (const centre of centres) {
      await page.locator('#overview-centre').selectOption(centre);
      assert.match(await explorer.locator('h3').innerText(), new RegExp(centre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      for (const alone of [false, true]) {
        await page.getByRole('radio', { name: alone ? 'Dr Aliza sahaja' : 'Semua parti', exact: true }).check();
        for (const percent of [false, true]) {
          await page.getByRole('button', { name: percent ? 'Peratus undi' : 'Jumlah undi', exact: true }).click();
          await page.waitForTimeout(30);
          const label = await explorer.locator('.centre-summary-chart').getAttribute('aria-label');
          assert.ok(label.includes('BERSAMA'));
          assert.equal(label.includes('PH'), !alone);
        }
      }
    }
    await page.locator('#overview-centre').selectOption('SRA JAIM Padang Jambu');
    assert.match(await explorer.innerText(), /S1: N\/A/);
    await explorer.locator('summary').click();
    assert.match(await explorer.locator('tbody tr').first().innerText(), /N\/A/);
    await explorer.locator('summary').click();
    await page.locator('#overview-centre').selectOption('SMK Bukit Baru');
    await page.getByRole('radio', { name: 'Semua parti', exact: true }).check();
    await page.getByRole('button', { name: 'Jumlah undi', exact: true }).click();
    assert.match(await explorer.locator('.centre-selected').innerText(), /5 saluran · 94 undi/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await explorer.screenshot({ path: `${out}/explorer-${width}-light.png` });
    await ranking.screenshot({ path: `${out}/ranking-${width}-light.png` });
    await page.getByRole('button', { name: 'Tukar mod warna', exact: true }).click();
    await explorer.screenshot({ path: `${out}/explorer-${width}-dark.png` });
    await ranking.screenshot({ path: `${out}/ranking-${width}-dark.png` });
    await page.getByRole('radio', { name: 'Dr Aliza sahaja', exact: true }).check();
    await explorer.screenshot({ path: `${out}/bersama-${width}.png` });
    await page.getByRole('button', { name: 'English', exact: true }).click();
    assert.match(await explorer.locator('h2').innerText(), /results at each polling centre/);
    await page.close();
    console.log(`PASS: ${width}px, 11 centres × 4 modes, missing data, light/dark, BM/EN`);
  }
  assert.deepEqual(errors, []);
  fs.writeFileSync(`${out}/results.json`, JSON.stringify({ widths: [1440,768,390,360], centres: 11, modes: 4, browserErrors: errors, overflow: false }, null, 2));
} finally { await browser.close(); }
