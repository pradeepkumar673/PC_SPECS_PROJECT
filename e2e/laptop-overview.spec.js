import { expect, test } from '@playwright/test';

test.describe('Step 11 Laptop Gaming Overview & Variant Comparison', () => {
  test('displays catalog-scoped ratio, unknown data exclusion, policy controls, and 3-variant comparison', async ({
    page,
  }) => {
    await page.goto('/overview');

    await expect(
      page.getByRole('heading', { name: /Laptop Gaming Overview & Variant Comparison/i })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'PERFORMANCE OVERVIEW' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'COMPARE YOUR MACHINES.' })).toBeVisible();

    await expect(page.getByText('0 of 0 evaluated games').first()).toBeVisible();
    await expect(page.getByText(/Omitted from numerator & denominator/i)).toBeVisible();
    await expect(
      page.getByText(/Coverage reflects ONLY evaluated games in this platform catalog\/filter/i)
    ).toBeVisible();

    // Verify side-by-side comparison highlights missing TGP and zero magic score
    await expect(page.getByText(/No synthetic overall hardware score/i)).toBeVisible();
    await page.getByRole('checkbox', { name: /SAMPLE-GA402XV-G14/i }).check();

    await expect(page.getByRole('cell', { name: /TGP Unknown/i })).toBeVisible();

    // Update target FPS filter and verify dashboard refreshes cleanly
    await page.getByLabel('Target FPS').selectOption('90');
    await expect(page.getByText(/Target ≥ 90 FPS/i)).toBeVisible();
  });
});
