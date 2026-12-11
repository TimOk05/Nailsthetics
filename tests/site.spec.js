import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const output = path.join(os.tmpdir(), 'nailsthetics-review');
const screenshots = process.env.NAILSTHETICS_CAPTURE === '1';

for (const width of [390, 768, 1440]) {
  test(`the page fits at ${width}px and all images load`, async ({ page }) => {
    const problems = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    page.on('requestfailed', (request) => problems.push(request.url()));
    page.on('response', (response) => {
      if (!response.ok()) problems.push(`${response.status()} ${response.url()}`);
    });
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    expect((await page.goto('./')).ok()).toBe(true);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const layout = await page.evaluate(async () => {
      await document.fonts.ready;
      const images = [...document.querySelectorAll('main img')];
      for (const image of images) image.loading = 'eager';
      await Promise.all(images.map((image) => image.decode()));
      return {
        bodyWidth: document.documentElement.scrollWidth,
        decoded: images.every((image) => image.naturalWidth > 0),
        loadedFonts: [...document.fonts].filter((font) => font.status === 'loaded').length,
      };
    });
    expect(layout).toEqual({ bodyWidth: width, decoded: true, loadedFonts: 3 });
    expect(problems).toEqual([]);

    if (screenshots) {
      await mkdir(output, { recursive: true });
      await expect(page.locator('#gloss')).toBeHidden();
      await page.screenshot({ path: path.join(output, `nailsthetics-${width}-hero.png`) });
      await page.screenshot({ path: path.join(output, `nailsthetics-${width}-full.png`), fullPage: true });
      await page.getByRole('button', { name: 'Replay gloss' }).click();
      await expect(page.locator('#gloss')).toBeVisible();
      await page.waitForTimeout(330);
      await page.locator('.gloss-frame').screenshot({ path: path.join(output, `nailsthetics-${width}-motion.png`) });
    }
  });
}

test('mobile menu, anchor links and keyboard gallery', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const menu = page.getByRole('button', { name: 'Menu' });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  if (screenshots) await page.screenshot({ path: path.join(output, 'nailsthetics-menu.png') });
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(page.getByRole('navigation')).toBeHidden();
  await menu.click();
  await page.getByRole('link', { name: 'The work', exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole('navigation')).toBeHidden();

  const photo = page.getByRole('link', { name: /sheer peach-pink almond/i });
  await photo.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Sheer almond' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close photograph' })).toBeFocused();
  if (screenshots) await page.screenshot({ path: path.join(output, 'nailsthetics-gallery.png') });
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(photo).toBeFocused();
});

test('treatment selection, note validation and copying stay on the demo', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const outward = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:')) outward.push(request.url());
    if (request.method() !== 'GET') outward.push(request.method());
  });
  await page.goto('./');
  await page.getByRole('link', { name: 'Plan an overlay with nail art' }).click();
  await expect(page).toHaveURL(/#appointment-draft$/);
  await expect(page.getByLabel('Appointment', { exact: true })).toHaveValue('Overlay + Nail Art');
  await page.getByRole('button', { name: 'Preview my note' }).click();
  await expect(page.getByLabel('Current product')).toBeFocused();
  await expect(page.getByLabel('Your appointment note')).toBeHidden();
  await page.getByLabel('Current product').selectOption('Hard gel');
  await page.getByLabel('Preferred length').selectOption('Shorter');
  await page.getByLabel('Design reference').fill('Black French tips');
  await page.getByRole('button', { name: 'Preview my note' }).click();
  const preview = page.getByLabel('Your appointment note');
  await expect(preview).toHaveValue(/Overlay \+ Nail Art[\s\S]+Hard gel[\s\S]+Shorter[\s\S]+Black French tips/);
  await page.getByRole('button', { name: 'Copy note' }).click();
  await expect(page.getByRole('status')).toHaveText('Note copied. Nothing has been sent.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Black French tips');
  if (screenshots) await page.locator('.note').screenshot({ path: path.join(output, 'nailsthetics-note.png') });
  await page.getByLabel('Preferred length').selectOption('As they are');
  await expect(preview).toBeHidden();
  expect(outward).toEqual([]);
  await expect(page.getByRole('link', { name: 'Book your nails' })).toHaveAttribute('href', 'https://book.heygoldie.com/nailstheticsbysj/checkout');
});

test('gloss shows and settles, including when reduced motion is chosen', async ({ page }) => {
  await page.goto('./');
  const replay = page.getByRole('button', { name: 'Replay gloss' });
  const effect = page.locator('#gloss');
  await expect(replay).toBeVisible();
  await expect(effect).toBeHidden();
  await replay.click();
  await expect(effect).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(effect).toBeHidden();
  await expect(replay).toBeHidden();
  await expect(page.locator('#gloss-photo')).toBeVisible();
  await page.reload();
  await expect(effect).toBeHidden();
  await expect(replay).toBeHidden();
});
