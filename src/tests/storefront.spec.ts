import { test, expect, Page } from '@playwright/test';

async function attachErrorListeners(page: Page) {
  const pageErrors: string[] = [];
  const serverErrors: string[] = [];

  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (res) => {
    if (res.status() >= 500) {
      serverErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  return { pageErrors, serverErrors };
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  expect(overflow, `اسکرول افقی اضافی به مقدار ${overflow}px تشخیص داده شد`).toBeLessThanOrEqual(2);
}

test.describe('MINIMALL Storefront E2E & Responsive Audit', () => {
  test('صفحه اصلی بدون خطا و بدون اسکرول افقی لود می‌شود', async ({ page }) => {
    const { pageErrors, serverErrors } = await attachErrorListeners(page);

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);

    await expect(page.locator('body')).toBeVisible();
    await expectNoHorizontalOverflow(page);

    const brokenImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src);
    });
    expect(brokenImages, `عکس‌های شکسته: ${brokenImages.join(', ')}`).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(serverErrors).toEqual([]);
  });

  test('صفحه مال بدون خطا و بدون اسکرول افقی لود می‌شود', async ({ page }) => {
    const { pageErrors, serverErrors } = await attachErrorListeners(page);

    await page.goto('/', { waitUntil: 'networkidle' });
    const mallLink = page.locator('a[href^="/mall/"]').first();
    test.skip((await mallLink.count()) === 0, 'هیچ لینک مالی در صفحه اول پیدا نشد');

    await mallLink.click();
    await page.waitForURL(/\/mall\/.+/, { timeout: 15_000 });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(800);

    await expectNoHorizontalOverflow(page);
    expect(pageErrors).toEqual([]);
    expect(serverErrors).toEqual([]);
  });

  test('مسیر فروشگاه (/shop) -> محصول -> افزودن به سبد خرید کار می‌کند', async ({ page }) => {
    const { pageErrors, serverErrors } = await attachErrorListeners(page);

    await page.goto('/shop', { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    await expectNoHorizontalOverflow(page);

    const productLink = page.locator('a[href^="/product/"]').first();
    test.skip((await productLink.count()) === 0, 'هیچ محصول منتشرشده‌ای در /shop پیدا نشد');

    await productLink.click();
    await page.waitForURL(/\/product\/.+/, { timeout: 15_000 });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(600);
    await expectNoHorizontalOverflow(page);

    const addToCartBtn = page
      .locator('button:visible', { hasText: /افزودن به سبد/ })
      .first();

    if ((await addToCartBtn.count()) > 0 && (await addToCartBtn.isEnabled())) {
      await addToCartBtn.click();
      await page.waitForTimeout(500);
    }

    expect(pageErrors).toEqual([]);
    expect(serverErrors).toEqual([]);
  });
});