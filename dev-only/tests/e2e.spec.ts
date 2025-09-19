import { test, expect } from '@playwright/test';

test('home loads and buttons exist', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await expect(page.locator('text=Parlay Builder')).toBeVisible();
  await page.getByRole('button', { name: '+ Add sportsbook leg' }).click();
  await page.getByRole('button', { name: '+ Add sportsbook leg' }).click();
  await page.getByRole('button', { name: '+ Add sportsbook leg' }).click();
  await expect(page.locator('text=Best price plan parlay decimal')).toBeVisible();
});
