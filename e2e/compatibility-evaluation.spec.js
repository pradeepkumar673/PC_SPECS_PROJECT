import { expect, test } from '@playwright/test';

test.describe('Step 08 Deterministic Compatibility Evaluation Flow', () => {
  test('selects exact SKU, runs compatibility check on game page, persists evaluation, and opens correction dialog', async ({
    page,
  }) => {
    await page.goto('/hardware');
    await page.getByLabel(/Search Manufacturer, Family, or Exact Model Code/i).fill('Legion 5');
    await page.getByRole('button', { name: 'Search Configurations' }).click();
    await expect(
      page.getByText(/Multiple variants matched \(2 exact configurations\)/i)
    ).toBeVisible();
    await page.getByRole('button', { name: 'Confirm Exact SKU' }).first().click();
    await expect(page.getByText('Confirmed Active SKU')).toBeVisible();

    const menuButton = page.getByRole('button', { name: /Open navigation menu/i });
    if (await menuButton.isVisible()) {
      await menuButton.click();
      await page.locator('#mobile-nav-drawer').getByRole('link', { name: /Games/i }).click();
    } else {
      await page
        .getByRole('navigation', { name: 'Primary navigation' })
        .getByRole('link', { name: /Games/i })
        .click();
    }

    await expect(page.getByText('Sample Action RPG (Dev Fixture)')).toBeVisible();
    await page
      .getByRole('link', { name: /Inspect Specs/i })
      .first()
      .click();

    await expect(page.getByText(/Deterministic Compatibility Check/i)).toBeVisible();
    await expect(page.getByText(/Active Rig:.*SAMPLE-82Y90001US/i)).toBeVisible();

    await page.getByLabel(/Target Resolution Context/i).selectOption('2560x1440');
    await page.getByRole('button', { name: 'Run Compatibility Check' }).click();

    await expect(page).toHaveURL(/\/evaluations\/.+/);
    await expect(page.getByText(/Meets recommended — Sample Action RPG/i)).toBeVisible();
    await expect(page.getByText(/Unavailable \(Req Check Only\)/i)).toBeVisible();
    await expect(
      page.getByText(/Official minimum\/recommended requirements do not establish expected FPS/i)
    ).toBeVisible();
    await expect(page.getByText(/Source: DEVELOPMENT_SAMPLE_FIXTURES/i).first()).toBeVisible();

    // Reload directly to confirm persistence in PostgreSQL
    await page.reload();
    await expect(page.getByText(/Meets recommended — Sample Action RPG/i)).toBeVisible();

    // Verify Report / Correction modal works
    await page.getByRole('button', { name: /Report Data \/ Request Correction/i }).click();
    await expect(
      page.getByRole('dialog', { name: /Report Data Issue \/ Suggest Correction/i })
    ).toBeVisible();
    await page.getByRole('button', { name: 'Generate Correction Bundle' }).click();
    await expect(page.getByText(/Correction report payload prepared and copied/i)).toBeVisible();
  });
});
