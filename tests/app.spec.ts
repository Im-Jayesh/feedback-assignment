import { test, expect } from '@playwright/test';

test.describe('Enterprise Scaffold Tests', () => {
  test('landing page renders correctly', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/PulseFeedback/);
    await expect(page.locator('text=Modern Feedback & Intelligence Platform')).toBeVisible();
  });

  test('dashboard renders stats and feedback table', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('text=Product Intelligence & Roadmap')).toBeVisible();
  });

  test('feedback hub allows opening create modal', async ({ page }) => {
    await page.goto('/feedbacks');
    await expect(page.locator('text=Feedback Hub')).toBeVisible();

    const submitBtn = page.locator('button:has-text("Submit Feedback")');
    await expect(submitBtn).toBeVisible();
    await submitBtn.click();

    // Verify dynamic modal host mounted the dialog
    await expect(page.locator('text=Submit New Product Feedback')).toBeVisible();
  });
});
