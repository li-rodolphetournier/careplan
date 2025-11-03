import { expect, test } from '@playwright/test';

test('home page loads correctly', async ({ page }) => {
  await page.goto('/');

  // Robust, accessible assertions matching the current login page
  await expect(page).toHaveTitle(/care plan/i);
  await expect(page.getByRole('img', { name: /care plan/i })).toBeVisible();
  await expect(page.getByRole('form', { name: /formulaire de connexion/i })).toBeVisible();
  await expect(page.getByLabel(/identifiant/i)).toBeVisible();
  await expect(page.getByLabel(/mot de passe/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /se connecter/i })).toBeVisible();
});
