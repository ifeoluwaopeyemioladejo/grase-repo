// Render a book HTML file to PDF with Chromium (Playwright).
// Produces a tagged PDF with a document outline (bookmarks) and live links.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [inp, out] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.resolve(inp), { waitUntil: 'networkidle', timeout: 300000 });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true,
                   outline: true, tagged: true, timeout: 600000 });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
