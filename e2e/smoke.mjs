import { chromium } from 'playwright';

const base = process.env.DREAMSAGE_URL ?? 'http://localhost:8081';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(45000);

try {
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.getByText('See what last night left behind.').waitFor();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByText('How do you want to use Somnia?').waitFor();
  await page.getByRole('button', { name: 'Dreamer mode' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Explore with sample month' }).click();
  await page.getByRole('tab', { name: 'Dreams' }).click();
  await page.getByText('Dreams', { exact: true }).first().waitFor();
  await page.getByRole('tab', { name: 'Patterns' }).click();
  await page.getByText(/nights|Everything else|goes with|might go|Nothing to see/i).first().waitFor();
  await page.getByRole('tab', { name: 'Today' }).click();
  await page.getByText('Coffee').first().click();
  await page.getByRole('tab', { name: 'You' }).click();
  await page.getByRole('radio', { name: 'Performance' }).click();
  console.log('smoke ok');
} finally {
  await browser.close();
}
