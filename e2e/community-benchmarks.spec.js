import { expect, test } from '@playwright/test';

test.describe('Step 12 Community Benchmark Contribution & Moderation Flow', () => {
  test('displays methodology disclosure, accepts authenticated report into pending queue cleanly', async ({
    page,
  }, testInfo) => {
    const suffix = `${testInfo.project.name.replace(/[^a-z0-9]/gi, '')}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const uniqueEmail = `e2e_bench_${suffix}@example.com`;

    await page.goto('/contribute');

    await expect(
      page.getByRole('heading', { name: /Community Benchmarks & Moderated Verification/i })
    ).toBeVisible();
    await expect(
      page.getByText(/Why Community Benchmark Results Vary Between Systems/i)
    ).toBeVisible();

    // Register user cleanly from Submit Report tab
    await page.getByRole('tab', { name: /Submit Report/i }).click();
    await page.getByRole('button', { name: 'Register' }).click();
    await page.getByLabel('Display Name').fill('E2E Contributor');
    await page.getByLabel('Email').fill(uniqueEmail);
    await page.getByLabel(/Password/i).fill('StrongPass123!');
    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page.getByText(/Submit Reproducible Benchmark Report/i)).toBeVisible();

    await page.getByLabel(/Average FPS/i).fill('76.4');
    await page.getByLabel(/1% Low FPS/i).fill('59.1');
    await page.getByLabel(/GPU TGP/i).fill('140');
    await page.getByLabel(/Test Environment Notes/i).fill('AC power mode, cool room');

    // Complete required confirmation & checklist
    const checkboxes = page
      .getByRole('group', { name: /Required Own-Test Confirmation/i })
      .locator('input[type="checkbox"]');
    const count = await checkboxes.count();
    for (let i = 0; i < count; i += 1) {
      await checkboxes.nth(i).check();
    }

    await page.getByRole('button', { name: 'Submit Benchmark Report' }).click();

    // Transitions cleanly to My Submissions with pending badge
    await expect(page.getByText(/My Submitted Benchmark Reports \(1\)/i)).toBeVisible();
    await expect(page.getByText('pending').first()).toBeVisible();
    await expect(page.getByText(/76.4 FPS/i)).toBeVisible();
  });
});
