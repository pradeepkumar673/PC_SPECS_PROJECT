import { expect, test } from '@playwright/test';

test.describe('Public navigation: Home -> Game Library -> Game Detail & Design System', () => {
  test('navigates Home -> Game Library -> Game Detail cleanly with zero horizontal overflow', async ({
    page,
  }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Home page
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Gaming Hardware Intelligence' })).toBeVisible();
    await expect(page.getByTestId('moonlit-petals')).toBeVisible();
    await expect(page.getByText('API Live')).toBeVisible();

    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(homeOverflow).toBe(false);

    // Hero search control works above MoonlitPetals
    const heroInput = page.getByPlaceholder(/Search PC games/i);
    await heroInput.fill('Sample');
    await page.getByRole('link', { name: /Browse Game Library/i }).click();

    // 2. Game Library (/games)
    await expect(page).toHaveURL(/\/games/);
    await expect(page.getByRole('heading', { name: 'Game Library' })).toBeVisible();
    await expect(page.getByText('Sample Action RPG (Dev Fixture)')).toBeVisible();

    const libraryOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(libraryOverflow).toBe(false);

    // Search via URL query params
    await page.getByPlaceholder('Filter games…').fill('Sample');
    await page.locator('sakuga-button', { hasText: 'Search' }).click();
    await expect(page).toHaveURL(/search=Sample/);
    await expect(page.getByText('Sample Action RPG (Dev Fixture)')).toBeVisible();

    // 3. Navigate to Game Detail (/games/:slug)
    await page
      .getByRole('link', { name: /Inspect Specs/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/games\/sample-action-rpg-dev-fixture/);
    await expect(
      page.getByRole('heading', { name: 'Sample Action RPG (Dev Fixture)' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Official PC System Requirements' })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Minimum Requirements' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Recommended Requirements' })).toBeVisible();

    const detailOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(detailOverflow).toBe(false);

    // 4. Design System gallery check (Tamil labels & zero overflow)
    await page.goto('/design-system');
    await expect(
      page.getByRole('heading', { name: 'Tamil Ink-Wash RPG Design System' })
    ).toBeVisible();
    const galleryOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(galleryOverflow).toBe(false);

    expect(pageErrors).toEqual([]);
  });
});
