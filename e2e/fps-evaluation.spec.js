import { expect, test } from '@playwright/test';

test.describe('Step 09 FPS Estimation & Zero-Fabrication Verification', () => {
  test('queries FPS benchmark hierarchy on Sample Action RPG and surfaces unavailable state cleanly', async ({
    page,
  }) => {
    await page.goto('/games/sample-action-rpg-dev-fixture');

    await expect(page.getByText(/Benchmark-Backed FPS Estimation & Confidence/i)).toBeVisible();

    await page.getByLabel('Quality Preset').selectOption('High');
    await page.getByLabel('Target FPS Line').selectOption('60');
    await page.getByRole('button', { name: 'Estimate FPS From Benchmarks' }).click();

    await expect(page.getByText('Unavailable (Insufficient Evidence)')).toBeVisible();
    await expect(page.getByText('No Measured or Calibrated FPS Chart Available')).toBeVisible();
    await expect(
      page.getByText('Zero benchmark observations are recorded for this game.')
    ).toBeVisible();
    await expect(page.getByText('Omitted (Not Measured)')).toBeVisible();
  });
});
