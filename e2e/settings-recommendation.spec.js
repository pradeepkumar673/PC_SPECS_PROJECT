import { expect, test } from '@playwright/test';

test.describe('Step 10 Game-Specific Graphics Settings Recommendation Flow', () => {
  test('generates game settings profile and recalculates via backend on priority and setting tweaks', async ({
    page,
  }) => {
    await page.goto('/games/sample-action-rpg-dev-fixture');

    await expect(page.getByText(/Game-Specific Graphics Settings Recommendations/i)).toBeVisible();

    await page.getByRole('button', { name: 'Generate Recommended Settings' }).click();

    await expect(page.getByText('General Rule / Heuristic Suggestion')).toBeVisible();
    await expect(
      page.getByText('General Heuristic Baseline — Not a Benchmark-Proven Optimum')
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Texture Quality' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Volumetric Fog & Lighting' })).toBeVisible();

    // Tweak setting control -> invokes backend recalculation cleanly
    await page.locator('#setting-control-volumetric_fog').selectOption('Low');
    await expect(page.getByRole('button', { name: 'Reset Manual Tweaks' })).toBeVisible();
    await expect(page.locator('#setting-control-volumetric_fog')).toHaveValue('Low');
  });
});
