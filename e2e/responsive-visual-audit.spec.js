import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1024x768', width: 1024, height: 768 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '390x844', width: 390, height: 844 },
  { name: '360x800', width: 360, height: 800 },
];

const AUDIT_ROUTES = [
  { path: '/', label: 'Homepage', headingRegex: /KNOW YOUR MACHINE/i },
  { path: '/games', label: 'Game Library', headingRegex: /Game Library/i },
  {
    path: '/games/sample-action-rpg-dev-fixture',
    label: 'Game Details',
    headingRegex: /Sample Action RPG/i,
  },
  { path: '/hardware', label: 'Laptop Dashboard', headingRegex: /YOUR MACHINE/i },
  {
    path: '/overview',
    label: 'Laptop Comparison',
    headingRegex: /Laptop Gaming Overview & Variant Comparison/i,
  },
  {
    path: '/contribute',
    label: 'Performance Analysis & Benchmarks',
    headingRegex: /Community Benchmarks & Moderated Verification/i,
  },
  { path: '/account', label: 'Account Login & Registration', headingRegex: /Account Access/i },
];

test.describe('Responsive 6-Viewport & Visual Quality Audit', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('gip_torii_intro_done', '1'));
  });

  test('verifies all routes, navigation, images, charts, tables, forms & footer across 6 viewports', async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== 'desktop-chromium',
      '6-viewport matrix runs once from desktop-chromium project'
    );
    test.setTimeout(120_000);

    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Unauthenticated session checks against /api/auth/me intentionally respond 401
        if (!text.includes('status of 401')) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    for (const route of AUDIT_ROUTES) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route.path, { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('heading', { name: route.headingRegex }).first()).toBeVisible({
        timeout: 15_000,
      });

      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });

        // Allow ResizeObserver / layout frame to settle after viewport resize
        await page.waitForTimeout(100);

        const banner = page.getByRole('banner');
        await expect(banner).toBeVisible();
        if (vp.width >= 1024) {
          await expect(
            banner.getByRole('navigation', { name: 'Primary navigation' })
          ).toBeVisible();
        } else {
          await expect(banner.getByRole('button', { name: 'Open navigation menu' })).toBeVisible();
        }

        const layoutAudit = await page.evaluate(() => {
          const docOverflow = document.documentElement.scrollWidth > window.innerWidth + 1;
          const brokenImages = Array.from(document.querySelectorAll('img')).filter((img) => {
            const style = window.getComputedStyle(img);
            return style.display !== 'none' && (!img.complete || img.naturalWidth === 0);
          }).length;
          const oversizedSvgCharts = Array.from(
            document.querySelectorAll('.recharts-responsive-container svg')
          ).filter((svg) => svg.getBoundingClientRect().right > window.innerWidth + 2).length;
          return { docOverflow, brokenImages, oversizedSvgCharts };
        });

        expect(layoutAudit.docOverflow, `${vp.name} horizontal overflow on ${route.path}`).toBe(
          false
        );
        expect(layoutAudit.brokenImages, `${vp.name} broken images on ${route.path}`).toBe(0);
        expect(layoutAudit.oversizedSvgCharts, `${vp.name} chart overflow on ${route.path}`).toBe(
          0
        );

        const footer = page.getByRole('contentinfo');
        await expect(footer.getByRole('slider', { name: /Slide to detonate/i })).toBeAttached();
        await expect(footer.getByRole('link', { name: 'GitHub', exact: true })).toBeAttached();
      }
    }

    // Registration mode form check on mobile (360x800)
    await page.setViewportSize({ width: 360, height: 800 });
    await page.getByRole('button', { name: 'Register', exact: true }).click();
    await expect(page.getByLabel('Display Name')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create Account' })).toBeVisible();

    // Mobile 360x800 ConfidentialFolder card details toggle
    await page.goto('/games', { waitUntil: 'domcontentloaded' });
    const folderTrigger = page.getByRole('button', { name: /CLICK FOR MORE DETAILS/i }).first();
    await expect(folderTrigger).toBeVisible();
    await folderTrigger.click();
    await expect(page.getByRole('button', { name: /CLOSE DETAILS/i }).first()).toBeVisible();
    await expect(page.getByText(/Open Archive Record/i).first()).toBeVisible();

    // Compatibility Evaluation page & Modal fit cleanly inside 360x800
    await page.goto('/hardware', { waitUntil: 'domcontentloaded' });
    await page.getByLabel(/Search Manufacturer, Family, or Exact Model Code/i).fill('Legion 5');
    await page.getByRole('button', { name: 'Search Configurations' }).click();
    await page.getByRole('button', { name: 'Confirm Exact SKU' }).first().click();

    await page.goto('/games/sample-action-rpg-dev-fixture', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Run Compatibility Check' }).click();
    await expect(page).toHaveURL(/\/evaluations\/.+/);
    const evalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(evalOverflow).toBe(false);
    await page.getByRole('button', { name: /Report Data \/ Request Correction/i }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    const modalBox = await dialog.locator('> div').boundingBox();
    expect(modalBox.width).toBeLessThanOrEqual(360);
    expect(modalBox.height).toBeLessThanOrEqual(800);
    await page.getByRole('button', { name: 'Close correction dialog' }).click();
    await expect(dialog).toBeHidden();

    // Design System: Sakuga VFX Arsenal (all 30 custom elements) on mobile 360x800 with zero overflow
    await page.goto('/design-system', { waitUntil: 'domcontentloaded' });
    const sakugaTab = page.getByRole('tab', { name: /Sakuga VFX \(All 30\)/i });
    await expect(sakugaTab).toBeVisible();
    await sakugaTab.click();
    await expect(page.getByText(/30 Live Components/i)).toBeVisible();
    await page.waitForTimeout(150);
    const sakugaOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(sakugaOverflow, '360x800 Sakuga Arsenal overflow').toBe(false);

    // Reduced-motion support check
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('moonlit-petals')).toHaveAttribute('data-reduced-motion', 'true');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
