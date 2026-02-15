const { chromium } = require('playwright');

(async () => {
  const urlBase = process.argv[2] || 'http://localhost:8080';
  const username = process.argv[3] || 'torikul';
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    console.log('Checking home page...');
    await page.goto(urlBase, { waitUntil: 'load', timeout: 60000 });
    const homeTitle = await page.title();
    const homeMeta = await page.locator('meta[name="description"]').evaluate((el) => el?.getAttribute('content') || '');
    console.log('Home title:', homeTitle);
    console.log('Home meta description:', homeMeta);

    const profileUrl = `${urlBase.replace(/\/$/, '')}/u/${username}`;
    console.log('Checking profile page:', profileUrl);
    await page.goto(profileUrl, { waitUntil: 'load', timeout: 60000 });
    // wait a bit for client-side scripts and fetches to run
    await page.waitForTimeout(1600);
    const profileTitle = await page.title();
    const profileMeta = await page.locator('meta[name="description"]').evaluate((el) => el?.getAttribute('content') || '');
    console.log('Profile title:', profileTitle);
    console.log('Profile meta description:', profileMeta);
  } catch (err) {
    console.error('Error while checking:', err);
    process.exitCode = 2;
  } finally {
    await browser.close();
  }
})();
