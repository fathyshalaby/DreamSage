import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const base = process.env.DREAMSAGE_URL ?? 'http://localhost:8081';
const out = '/opt/cursor/artifacts';
fs.mkdirSync(out, { recursive: true });

async function shot(page, name) {
  await page.screenshot({ path: path.join(out, name), fullPage: false });
}

async function walk(page, prefix) {
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.getByText('Load sample month').waitFor();
  await shot(page, `${prefix}_welcome.png`);
  await page.getByText('Load sample month').click();
  await page.getByRole('tab', { name: 'Today' }).waitFor();
  await shot(page, `${prefix}_today.png`);

  await page.getByText('Sweets').first().click();
  await page.getByText('Stress').first().click();
  await shot(page, `${prefix}_day_logged.png`);

  await page.getByRole('tab', { name: 'Dreams' }).click();
  await page.getByText('Write one').click();
  await page.getByLabel('Dream title').fill('The locked school');
  await page.getByLabel('Your dream').fill('I was back at school and every door was locked. I felt anxious.');
  await shot(page, `${prefix}_dream_entry.png`);
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByText('How did it leave you?').waitFor();
  await page.getByText('Anxious').click();
  await page.getByText('It was a nightmare').click();
  await page.getByRole('button', { name: 'Next' }).click();
  await shot(page, `${prefix}_dream_saved.png`);

  await page.getByRole('tab', { name: 'Patterns' }).click();
  await page.getByText(/goes with|might go|Everything else|nights/i).first().waitFor();
  await shot(page, `${prefix}_patterns.png`);

  await page.getByRole('tab', { name: 'You' }).click();
  await page.getByText('This data is made up').waitFor();
  await shot(page, `${prefix}_you.png`);
}

const browser = await chromium.launch({ headless: true });

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  recordVideo: { dir: out, size: { width: 390, height: 844 } },
});
const mobilePage = await mobile.newPage();
await walk(mobilePage, 'mobile');
const mobileVideo = await mobilePage.video()?.path();
await mobile.close();
if (mobileVideo) fs.renameSync(mobileVideo, path.join(out, 'dreamsage_mobile_journal_and_patterns.webm'));

const desktop = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: out, size: { width: 1280, height: 800 } },
});
const desktopPage = await desktop.newPage();
await walk(desktopPage, 'desktop');
const desktopVideo = await desktopPage.video()?.path();
await desktop.close();
if (desktopVideo) fs.renameSync(desktopVideo, path.join(out, 'dreamsage_desktop_journal_and_patterns.webm'));

await browser.close();
console.log('demo artifacts written');
