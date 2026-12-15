import { expect, test } from '@playwright/test';

test.describe('Torii Shrine Loading Intro & Interactive Optical Reveal', () => {
  test('displays Crimson Torii intro on first load, surges on click, reveals HomePage on completion, and replays on Navbar click', async ({
    page,
  }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // Fresh visit (no prior sessionStorage) -> Torii loading experience appears immediately
    await page.goto('/');

    const intro = page.getByTestId('torii-shrine-intro');
    await expect(intro).toBeVisible();
    await expect(page.getByText(/இன்று இணைந்ததற்கு நன்றி/)).toBeAttached();
    await expect(page.getByText(/ఈరోజు చేరినందుకు ధన్యవాదాలు/)).toBeAttached();
    await expect(page.getByText(/本日はようこそ私のサイトへ/)).toBeAttached();
    await expect(page.getByText(/ഇന്ന് എന്നോടൊപ്പം ചേർന്നതിന് നന്ദി/)).toBeAttached();
    await expect(page.getByText('光の女神となる')).toBeAttached();
    await expect(page.getByText('LOADING', { exact: true })).toBeVisible();
    await expect(page.getByTestId('intro-loading-subtitle')).toHaveText(
      'プラディープ・クマール司令官が歓迎します'
    );

    const overflowDuringIntro = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflowDuringIntro).toBe(false);

    // Click stage to surge to Act 4 / 2s white-screen crest & glitch finale, then auto-complete cleanly
    await intro.click({ position: { x: 200, y: 200 } });
    await page.waitForTimeout(250);
    await intro.click({ position: { x: 220, y: 220 } });
    await page.waitForTimeout(250);
    await intro.click({ position: { x: 240, y: 240 } });

    await expect(intro).toBeHidden({ timeout: 8000 });
    await expect(
      page.getByRole('heading', { name: /KNOW YOUR MACHINE\.\s*ENTER ANY WORLD\./i })
    ).toBeVisible();

    // Clicking the Torii shrine button in Navbar replays the exact opening experience on click
    const width = page.viewportSize()?.width ?? 1440;
    if (width >= 768) {
      await page.getByRole('button', { name: 'Replay Torii shrine intro' }).click();
      await expect(intro).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(intro).toBeHidden({ timeout: 5000 });
    }

    expect(pageErrors).toEqual([]);
  });

  test('loops white-screen glitch while backend/components load and reveals backend connecting notice after 3s', async ({
    page,
  }) => {
    let backendOnline = false;
    await page.route('**/api/health', async (route) => {
      if (!backendOnline) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'starting' }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto('/');
    const intro = page.getByTestId('torii-shrine-intro');
    await expect(intro).toBeVisible();

    // Surge rapidly to the white-screen crest finale
    await intro.click({ position: { x: 200, y: 200 } });
    await page.waitForTimeout(150);
    await intro.click({ position: { x: 220, y: 220 } });
    await page.waitForTimeout(150);
    await intro.click({ position: { x: 240, y: 240 } });

    const notice = page.getByTestId('intro-backend-connecting');
    await expect(notice).toBeAttached();

    // First 2s white-screen cycle + early wait (< 3s): still hidden while glitch loops
    await page.waitForTimeout(2200);
    await expect(intro).toBeVisible();
    const opacityBefore3s = await notice.evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(opacityBefore3s).toBeLessThan(0.15);

    // Past 3s wait loop: "Please wait, the backend is connecting..." fades in cleanly
    await page.waitForTimeout(3600);
    await expect(intro).toBeVisible();
    await expect(page.getByText('Please wait, the backend is connecting...')).toBeVisible();

    // Restore backend connectivity -> polling picks it up and dismisses intro cleanly
    backendOnline = true;
    await expect(intro).toBeHidden({ timeout: 6000 });
    await expect(
      page.getByRole('heading', { name: /KNOW YOUR MACHINE\.\s*ENTER ANY WORLD\./i })
    ).toBeVisible();
  });
});
