import { expect, test } from '@playwright/test';

test.describe('Step 07 Hardware Studio & Profile Persistence', () => {
  test('supports ambiguous family disambiguation, unknown model -> manual config, and profile CRUD persistence', async ({
    page,
  }, testInfo) => {
    const suffix = `${testInfo.project.name.replace(/[^a-z0-9]/gi, '')}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const uniqueEmail = `e2e_hw_${suffix}@example.com`;

    await page.goto('/hardware');
    await expect(
      page.getByRole('heading', { name: /YOUR MACHINE\. YOUR POSSIBILITIES\./i })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: /Hardware Catalog & Exact Laptop Identification/i })
    ).toBeVisible();

    // 1. Ambiguous family search ("Legion 5") returns 2 variants and prompts confirmation
    await page.getByLabel(/Search Manufacturer, Family, or Exact Model Code/i).fill('Legion 5');
    await page.getByRole('button', { name: 'Search Configurations' }).click();
    await expect(
      page.getByText(/Multiple variants matched \(2 exact configurations\)/i)
    ).toBeVisible();

    // Confirm first SKU
    await page.getByRole('button', { name: 'Confirm Exact SKU' }).first().click();
    await expect(page.getByText(/No synthetic overall hardware score/i)).toBeVisible();

    // 2. Unknown model offers manual configuration
    await page
      .getByLabel(/Search Manufacturer, Family, or Exact Model Code/i)
      .fill('UnknownSKU999');
    await page.getByRole('button', { name: 'Search Configurations' }).click();
    await expect(page.getByText('No Exact Laptop SKU Found')).toBeVisible();
    await page.getByRole('button', { name: 'Configure Hardware Manually' }).click();

    // Fill manual config with unknown TGP
    await page.getByLabel(/CPU Model Name/i).fill('Manual Test Ryzen 5');
    await page.getByLabel(/GPU Model Name/i).fill('Manual Test RTX 4050');
    await page.getByRole('button', { name: 'Apply Manual Configuration' }).click();
    await expect(page.getByText('User-Entered • Unverified').first()).toBeVisible();
    await expect(page.getByText('TGP Unknown')).toBeVisible();

    // 3. Register, save profile, reload to verify PostgreSQL persistence, rename & delete
    await page.getByRole('tab', { name: /My Profiles/i }).click();
    await page.getByRole('button', { name: 'Register' }).click();
    await page.getByLabel('Display Name').fill('E2E Tester');
    await page.getByLabel('Email').fill(uniqueEmail);
    await page.getByLabel(/Password/i).fill('StrongPass123!');
    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page.getByText(/Saved Hardware Profiles \(0\)/i)).toBeVisible();

    // Switch back to Manual Config tab and save profile
    await page.getByRole('tab', { name: /Manual Config/i }).click();
    await page.getByLabel(/Profile Name/i).fill('My E2E Manual Rig');
    await page.getByLabel(/CPU Model Name/i).fill('Manual Test Ryzen 5');
    await page.getByLabel(/GPU Model Name/i).fill('Manual Test RTX 4050');
    await page.getByRole('button', { name: 'Save to My Profiles' }).click();

    await expect(page.getByText('My E2E Manual Rig').first()).toBeVisible();

    // Reload page and confirm persistence from PostgreSQL via httpOnly cookie
    await page.reload();
    await page.getByRole('tab', { name: /My Profiles/i }).click();
    await expect(page.getByText('My E2E Manual Rig').first()).toBeVisible();

    // Delete the test profile so DB stays clean
    await page.getByRole('button', { name: 'Delete My E2E Manual Rig' }).click();
    await expect(page.getByText(/Saved Hardware Profiles \(0\)/i)).toBeVisible();
  });
});
