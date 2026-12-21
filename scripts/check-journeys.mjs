import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const origin = process.env.WEBSITE_PREVIEW_ORIGIN || 'http://127.0.0.1:4318';
const routes = ['/', '/ai/', '/product/campaigns/', '/product/conversations/', '/product/payments/', '/developers/', '/pricing.html'];
const documents = ['/privacy.html', '/terms.html', '/docs/agents/', '/docs/agents/claude.html'];
const browser = await chromium.launch({ headless: true });
const localTargets = new Set();
const errors = [];
let scans = 0;
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  for (const route of [...routes, ...documents]) {
    assert.equal((await page.goto(origin + route, { waitUntil: 'networkidle' })).status(), 200, route);
    assert.equal(await page.locator('h1').count(), 1, `${route}: one main heading`);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://nudgestack.co.in' + route);
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${route}: overflow at ${width}`);
      if (width === 390 || width === 1440) {
        await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
        const issues = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })).violations.map(issue => ({ id: issue.id, nodes: issue.nodes.map(node => node.target) })));
        assert.deepEqual(issues, [], `${route}: accessibility at ${width}: ${JSON.stringify(issues)}`);
        scans++;
      }
    }
    for (const href of await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => node.href))) {
      const url = new URL(href);
      if (url.origin === origin || url.hostname === 'nudgestack.co.in') localTargets.add(url.pathname + url.search + url.hash);
    }
  }
  const checker = await browser.newPage();
  for (const target of localTargets) {
    const url = new URL(origin + target);
    assert.equal((await page.request.get(url.origin + url.pathname + url.search)).status(), 200, target);
    if (url.hash && !url.pathname.endsWith('.md')) {
      await checker.goto(url.href, { waitUntil: 'domcontentloaded' });
      assert.ok(await checker.evaluate(id => !!document.getElementById(decodeURIComponent(id)), url.hash.slice(1)), `Missing fragment: ${target}`);
    }
  }
  await page.goto(origin + '/');
  await page.setViewportSize({ width: 1440, height: 1000 });
  const product = page.locator('nav details.product-menu summary');
  await product.focus(); await page.keyboard.press('Enter');
  assert.equal(await page.locator('nav details.product-menu').getAttribute('open'), '');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('nav details.product-menu').getAttribute('open'), null);
  await page.getByRole('link', { name: 'Explore campaigns', exact: true }).click();
  assert.equal(new URL(page.url()).pathname, '/product/campaigns/');
  await page.getByRole('navigation').getByRole('link', { name: 'Pricing', exact: true }).filter({ visible: true }).click();
  assert.equal(new URL(page.url()).pathname, '/pricing.html');
  assert.match(await page.locator('main').innerText(), /1,999/);
  assert.match(await page.locator('main').innerText(), /19,990/);
  for (const link of await page.getByRole('link', { name: 'Start free', exact: true }).all()) assert.equal(await link.getAttribute('href'), 'https://app.nudgestack.co.in/sign-up');
  await page.goto(origin + '/');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByText('Menu', { exact: true }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'Forms', exact: true }).filter({ visible: true }).click();
  assert.equal(new URL(page.url()).pathname, '/product/conversations/');
  assert.equal(new URL(page.url()).hash, '#forms');
  await page.goto(origin + '/ai/');
  assert.equal(await page.getByRole('link', { name: 'See supported assistants and setup', exact: true }).getAttribute('href'), 'https://nudgestack.co.in/docs/agents/');
  assert.deepEqual(errors, []);
  console.log(`PASS: ${routes.length} commercial pages and ${documents.length} document samples, five widths, ${scans} accessibility scans, ${localTargets.size} local destinations, keyboard/mobile/conversion journeys.`);
} finally {
  await browser.close();
}
