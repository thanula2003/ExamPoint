// @ts-check
// tests/login.spec.js
import{ test, expect } from '@playwright/test';

test.describe('Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login'); // adjust to your actual dev URL/port
  });

  test.describe('Dark Mode Toggle', () => {
    test('defaults to light mode', async ({ page }) => {
      await expect(page.locator('.login-root')).toHaveClass(/light/);
      await expect(page.locator('.login-root')).not.toHaveClass(/dark/);
    });
  
    test('clicking theme button switches to dark mode', async ({ page }) => {
      await page.getByLabel('Toggle dark mode').click();
      await expect(page.locator('.login-root')).toHaveClass(/dark/);
    });
  
    test('clicking theme button twice returns to light mode', async ({ page }) => {
      const themeBtn = page.getByLabel('Toggle dark mode');
  
      await themeBtn.click(); // light -> dark
      await expect(page.locator('.login-root')).toHaveClass(/dark/);
  
      await themeBtn.click(); // dark -> light
      await expect(page.locator('.login-root')).toHaveClass(/light/);
    });
  
    test('theme persists after page reload', async ({ page }) => {
      await page.getByLabel('Toggle dark mode').click();
      await expect(page.locator('.login-root')).toHaveClass(/dark/);
  
      await page.reload();
  
      // This assumes ThemeContext persists to localStorage.
      // If it doesn't, this test SHOULD fail — and that tells you something worth fixing.
      await expect(page.locator('.login-root')).toHaveClass(/dark/);
    });
  
    test('background color visibly changes between modes', async ({ page }) => {
      const root = page.locator('.login-root');
  
      const lightBg = await root.evaluate((el) => getComputedStyle(el).backgroundColor);
  
      await page.getByLabel('Toggle dark mode').click();
  
      const darkBg = await root.evaluate((el) => getComputedStyle(el).backgroundColor);
  
      expect(lightBg).not.toBe(darkBg);
    });
  })});;