import { expect, test } from '@playwright/test';

test.describe('Public navigation: Home -> Game Library -> Game Detail & Design System', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('gip_torii_intro_done', '1'));
  });

  test('navigates Home -> Game Library -> Game Detail cleanly with zero horizontal overflow', async ({
    page,
  }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Home page (Prompt 3 7-section unified layout)
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /KNOW YOUR MACHINE\.\s*ENTER ANY WORLD\./i })
    ).toBeVisible();
    await expect(page.getByTestId('moonlit-petals')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'THE GAME COLLECTION' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /YOUR HARDWARE\.\s*YOUR NEXT ADVENTURE\./i })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'UNDERSTAND EVERY FRAME.' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'EVERY LAPTOP HAS A STORY.' })).toBeVisible();
    await expect(page.getByTestId('tamil-ascii-rain')).toBeVisible();
    await expect(page.getByText('API Live').last()).toBeVisible();

    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(homeOverflow).toBe(false);

    // Hero search control works above MoonlitPetals
    const heroInput = page.getByPlaceholder(/Search PC games/i);
    await heroInput.fill('Sample');
    await page.getByRole('link', { name: /Explore Games/i }).click();

    // 2. Game Library (/games)
    await expect(page).toHaveURL(/\/games/);
    await expect(page.getByRole('heading', { name: 'Game Library' })).toBeVisible();
    await expect(page.getByText('Sample Action RPG (Dev Fixture)')).toBeVisible();

    const libraryOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(libraryOverflow).toBe(false);

    // Search via URL query params + Hardware filter
    await page.getByPlaceholder('Filter games…').fill('Sample');
    await page.locator('sakuga-button', { hasText: 'Search' }).click();
    await expect(page).toHaveURL(/search=Sample/);
    await expect(page.getByText('Sample Action RPG (Dev Fixture)')).toBeVisible();

    await page.getByLabel(/Hardware RAM Requirement/i).selectOption('16');
    await expect(page).toHaveURL(/maxRamGb=16/);
    await expect(page.getByText('Sample Action RPG (Dev Fixture)')).toBeVisible();

    // Prompt 5 ConfidentialFolder CLICK FOR MORE DETAILS interaction (open -> dossier -> close)
    const moreDetailsBtn = page.getByRole('button', { name: 'CLICK FOR MORE DETAILS' }).first();
    await expect(moreDetailsBtn).toBeVisible();
    await moreDetailsBtn.click();
    await expect(page.getByRole('button', { name: 'CLOSE DETAILS' }).first()).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    await expect(page.getByText(/Sample 8-core x86_64 CPU/i).first()).toBeVisible();
    await page.getByRole('button', { name: 'CLOSE DETAILS' }).first().click();
    await expect(
      page.getByRole('button', { name: 'CLICK FOR MORE DETAILS' }).first()
    ).toHaveAttribute('aria-expanded', 'false');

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
    await expect(page.getByRole('heading', { name: 'SELECT YOUR HARDWARE' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Requirements Comparison' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'CAN YOUR MACHINE RUN THIS WORLD?' })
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

  test('renders botanical illustration layers and Prompt 2 editorial navigation across desktop, tablet & mobile', async ({
    page,
  }) => {
    await page.goto('/');

    // Botanical branches, divider, canopy footer & MoonlitPetals are non-blocking overlays
    await expect(page.getByTestId('botanical-hero-branches')).toBeVisible();
    await expect(page.getByTestId('botanical-hero-branches')).toHaveClass(/pointer-events-none/);
    await expect(page.getByTestId('botanical-divider')).toHaveCount(5);
    await expect(page.getByTestId('botanical-divider').first()).toBeVisible();
    await expect(page.getByTestId('botanical-footer-branches')).toBeVisible();
    await expect(page.getByTestId('moonlit-petals')).toBeVisible();

    const width = page.viewportSize()?.width ?? 1440;
    const banner = page.getByRole('banner');
    const primaryNav = banner.getByRole('navigation', { name: 'Primary navigation' });

    if (width >= 1024) {
      // Desktop: all 6 editorial links, active aria-current, and header search toggle
      for (const label of [
        'Home',
        'Games',
        'Laptop Compatibility',
        'Performance',
        'Compare',
        'About',
      ]) {
        await expect(primaryNav.getByRole('link', { name: label })).toBeVisible();
      }
      await expect(primaryNav.getByRole('link', { name: 'Home' })).toHaveAttribute(
        'aria-current',
        'page'
      );
      await expect(banner.getByRole('link', { name: 'Sign In' })).toBeVisible();

      await banner.getByRole('button', { name: 'Open catalog search' }).click();
      const headerSearchInput = banner.getByRole('searchbox');
      await expect(headerSearchInput).toBeVisible();
      await headerSearchInput.fill('Sample');
      await headerSearchInput.press('Enter');
      await expect(page).toHaveURL(/\/games\?search=Sample/);
      await expect(
        page
          .getByRole('banner')
          .getByRole('navigation', { name: 'Primary navigation' })
          .getByRole('link', { name: 'Games' })
      ).toHaveAttribute('aria-current', 'page');

      await page
        .getByRole('banner')
        .getByRole('navigation', { name: 'Primary navigation' })
        .getByRole('link', { name: 'Compare' })
        .click();
      await expect(page).toHaveURL(/\/overview/);
      await expect(
        page.getByRole('heading', { name: /Laptop Gaming Overview & Variant Comparison/i })
      ).toBeVisible();
    } else {
      // Mobile & Tablet: responsive drawer toggles open, keyboard Escape closes, and navigation works
      const openBtn = page.getByRole('button', { name: 'Open navigation menu' });
      await expect(openBtn).toBeVisible();
      await openBtn.click();
      const closeBtn = page.getByRole('button', { name: 'Close navigation menu' });
      await expect(closeBtn).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(page.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute(
        'aria-expanded',
        'false'
      );

      await page.getByRole('button', { name: 'Open navigation menu' }).click();
      await page.locator('#mobile-nav-drawer').getByRole('link', { name: 'Games' }).click();
      await expect(page).toHaveURL(/\/games/);
      await expect(page.getByRole('heading', { name: 'Game Library' })).toBeVisible();
    }

    // Prompt 8 Final Footer: SlideToDetonate & SocialPreviewDock live verification
    const contentInfo = page.getByRole('contentinfo');
    await contentInfo.scrollIntoViewIfNeeded();
    const fuseSlider = contentInfo.getByRole('slider', { name: /Slide to detonate/i });
    await expect(fuseSlider).toBeVisible();
    await fuseSlider.focus();
    await fuseSlider.press('End');
    await expect(
      contentInfo.getByText(
        /Full-page detonation blast #1 triggered safely — zero data modified\./i
      )
    ).toBeVisible();
    await expect(page.getByTestId('footer-detonation-blast')).toBeVisible();

    const githubDockLink = contentInfo.getByRole('link', { name: 'GitHub', exact: true });
    await expect(githubDockLink).toBeVisible();
    await githubDockLink.hover();
    await expect(contentInfo.locator('[data-card="github"]')).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);
  });
});
