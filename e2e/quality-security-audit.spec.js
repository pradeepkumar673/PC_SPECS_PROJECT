import { expect, test } from '@playwright/test';

test.describe('Step 13 Quality, Security, Resilience, Accessibility & Core E2E Audit', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => window.sessionStorage.setItem('gip_torii_intro_done', '1'));
  });

  test('completes core journey (search -> auth -> profile -> compatibility -> FPS -> settings -> overview -> benchmark -> moderation) with zero console or 5xx errors', async ({
    page,
  }, testInfo) => {
    const consoleErrors = [];
    const pageErrors = [];
    const serverErrors = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error' && !msg.text().includes('status of 401')) {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (res) => {
      if (res.status() >= 500) serverErrors.push(`${res.status()} ${res.url()}`);
    });

    const suffix = `${testInfo.project.name.replace(/[^a-z0-9]/gi, '')}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const userEmail = `e2e_audit_${suffix}@example.com`;

    // 1. Visitor searches a game on Home -> navigates to Game Library -> opens Game Detail
    await page.goto('/');
    await expect(page.getByTestId('moonlit-petals')).toHaveAttribute('data-reduced-motion');
    await page.getByPlaceholder(/Search PC games/i).fill('Action RPG');
    await page.getByRole('button', { name: 'Find Games' }).click();
    await expect(page).toHaveURL(/\/games\?search=Action/);
    await expect(page.getByText('Sample Action RPG (Dev Fixture)')).toBeVisible();

    // 2. Register and create/select a laptop hardware profile
    await page.goto('/account');
    await page.getByRole('button', { name: 'Register' }).click();
    await page.getByLabel('Display Name').fill('Step 13 Auditor');
    await page.getByLabel('Email').fill(userEmail);
    await page.getByLabel(/Password/i).fill('AuditPass123!');
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page.getByText(userEmail)).toBeVisible();

    // Non-admin user must be blocked (403) from admin moderation endpoint (checked via context.request so Chromium console stays clean)
    const nonAdminRes = await page
      .context()
      .request.get('http://localhost:5000/api/admin/benchmarks/reports');
    expect(nonAdminRes.status()).toBe(403);

    await page.goto('/hardware');
    await page
      .getByLabel(/Search Manufacturer, Family, or Exact Model Code/i)
      .fill('SAMPLE-82Y90001US');
    await page.getByRole('button', { name: 'Search Configurations' }).click();
    await expect(page.getByText('SAMPLE-82Y90001US').first()).toBeVisible();
    await page.getByRole('button', { name: 'Confirm Exact SKU' }).first().click();

    await page.getByLabel('Profile name to save').fill(`Auditor Rig ${suffix}`);
    await page.getByRole('button', { name: 'Save to My Profiles' }).click();
    await page.getByRole('tab', { name: /My Profiles/i }).click();
    await expect(page.getByText(`Auditor Rig ${suffix}`).first()).toBeVisible();

    // 3. Evaluate compatibility, FPS unavailable evidence, and adjust graphics settings
    await page.goto('/games/sample-action-rpg-dev-fixture');
    await expect(
      page.getByRole('heading', { name: 'Sample Action RPG (Dev Fixture)' })
    ).toBeVisible();
    await page.getByRole('button', { name: 'Run Compatibility Check' }).click();
    await expect(page).toHaveURL(/\/evaluations\/.+/);
    await expect(page.getByText(/Meets recommended — Sample Action RPG/i)).toBeVisible();

    await page.getByRole('link', { name: /Back to Sample Action RPG/i }).click();
    await page.getByRole('button', { name: 'Estimate FPS From Benchmarks' }).click();
    await expect(page.getByText('Unavailable (Insufficient Evidence)')).toBeVisible();

    await page.getByRole('button', { name: 'Generate Recommended Settings' }).click();
    await expect(page.getByText('General Rule / Heuristic Suggestion')).toBeVisible();
    await page.getByLabel('Quality vs FPS Priority').selectOption('performance');
    await expect(page.getByRole('heading', { name: 'Texture Quality' })).toBeVisible();

    // 4. View Laptop Overview & comparison
    await page.goto('/overview');
    await expect(
      page.getByRole('heading', { name: /Laptop Gaming Overview & Variant Comparison/i })
    ).toBeVisible();
    await expect(page.getByText(/0 of 0 evaluated games/i).first()).toBeVisible();

    // 5. Submit community benchmark and inspect admin moderation queue flow (intercepted admin view so parallel DB FPS tests stay isolated)
    await page.goto('/contribute');
    await page.getByRole('tab', { name: /Submit Report/i }).click();
    await page.getByLabel(/Average FPS/i).fill('81.5');
    await page.getByLabel(/1% Low FPS/i).fill('63.0');
    const checks = page
      .getByRole('group', { name: /Required Own-Test Confirmation/i })
      .locator('input[type="checkbox"]');
    const checkCount = await checks.count();
    for (let i = 0; i < checkCount; i += 1) {
      await checks.nth(i).check();
    }
    await page.getByRole('button', { name: 'Submit Benchmark Report' }).click();
    await expect(page.getByText(/My Submitted Benchmark Reports/i)).toBeVisible();
    await expect(page.getByText(/81.5 FPS/i)).toBeVisible();

    // Verify admin queue UI and moderation action cleanly
    await page.route('**/api/auth/me', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            user: {
              id: 'mod-admin-1',
              displayName: 'E2E Moderator',
              email: userEmail,
              role: 'admin',
            },
            csrfToken: 'e2e-admin-csrf',
          },
        }),
      })
    );
    let moderated = false;
    await page.route(
      (url) => url.pathname.startsWith('/api/admin/benchmarks/reports'),
      async (route) => {
        if (route.request().method() === 'GET') {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              data: {
                reports: [
                  {
                    id: 'rep-e2e-1',
                    averageFps: 81.5,
                    low1PercentFps: 63,
                    resolution: '1920x1080',
                    preset: 'High',
                    upscaling: 'none',
                    deviceClass: 'laptop',
                    gpuTgpW: 140,
                    gameVersion: '1.0',
                    moderationStatus: moderated ? 'approved' : 'pending',
                    suspiciousFlags: [],
                    game: { title: 'Sample Action RPG (Dev Fixture)' },
                    gpu: { model: 'GeForce RTX 4060 Laptop GPU' },
                    cpu: { model: 'Ryzen 7 7840HS' },
                    user: { displayName: 'Step 13 Auditor' },
                  },
                ],
                auditLogs: moderated
                  ? [
                      {
                        id: 'audit-e2e-1',
                        jobType: 'community_moderation_approve',
                        errorSummary: 'Verified E2E metrics match',
                      },
                    ]
                  : [],
              },
            }),
          });
          return;
        }
        moderated = true;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: {
              report: { id: 'rep-e2e-1', moderationStatus: 'approved' },
              createdBenchmark: { id: 'gb-e2e-1' },
              auditLog: { id: 'audit-e2e-1' },
            },
          }),
        });
      }
    );

    await page.reload();
    await page.getByRole('tab', { name: /Moderation Queue/i }).click();
    await page.getByLabel(/Moderation reason for rep-e2e-1/i).fill('Verified E2E metrics match');
    await page.getByRole('button', { name: 'Approve', exact: true }).click();
    await expect(page.getByText('community_moderation_approve')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(serverErrors).toEqual([]);
  });

  test('handles API downtime with retry, empty catalog, slow network, reduced motion, Tamil text & keyboard nav', async ({
    page,
  }) => {
    // 1. Reduced motion + Tamil rendering + Keyboard Skip Link
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByTestId('moonlit-petals')).toHaveAttribute('data-reduced-motion', 'true');

    // Prompt 3 rule: Tamil Unicode belongs strictly to TamilAsciiRain matrix canvas, never prose or nav/CJK glyphs
    await expect(page.getByTestId('tamil-ascii-rain')).toHaveAttribute(
      'data-reduced-motion',
      'true'
    );
    const rainGlyphCount = await page
      .getByTestId('tamil-ascii-rain')
      .getAttribute('data-glyph-count');
    expect(Number(rainGlyphCount)).toBeGreaterThan(0);

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/[\u0B80-\u0BFF\u3040-\u30FF\u4E00-\u9FFF]/);

    // Keyboard Tab focuses Skip to main content link
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();

    // Verify no horizontal overflow on active viewport
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);

    // 2. API downtime -> ErrorState alert + Try Again recovery
    let failMode = true;
    const isGamesApiUrl = (url) => url.pathname === '/api/games';
    await page.route(isGamesApiUrl, async (route) => {
      if (failMode) {
        await route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: JSON.stringify({ error: { code: 'SERVICE_UNAVAILABLE', message: 'API offline' } }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto('/games');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Try Again' })).toBeVisible();

    failMode = false;
    await page.getByRole('button', { name: 'Try Again' }).click();
    await expect(page.getByText('Sample Action RPG (Dev Fixture)')).toBeVisible();

    // 3. Slow network + Empty catalog
    await page.unroute(isGamesApiUrl);
    await page.route(isGamesApiUrl, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 250));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [],
          pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
        }),
      });
    });

    await page.goto('/games?search=NoSuchGameXYZ');
    await expect(page.getByText(/No matching games found/i)).toBeVisible();
  });
});
