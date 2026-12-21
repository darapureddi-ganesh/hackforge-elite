import { test, expect } from '@playwright/test';
test('registers and creates a competition workspace', async ({ page }) => {
  const suffix=Date.now().toString(36);
  await page.goto('/');
  await page.getByRole('button',{name:'Create a local account'}).click();
  await page.getByLabel('Name').fill('Demo Builder');
  await page.getByLabel('Email').fill(`demo-${suffix}@example.test`);
  await page.getByLabel('Password').fill('DemoPassword123!');
  await page.getByRole('button',{name:'Register'}).click();
  await expect(page.getByRole('heading',{name:'Make the next idea count.'})).toBeVisible();
  await page.getByRole('button',{name:'New workspace'}).click();
  await page.getByLabel('Hackathon name').fill(`Civic Challenge ${suffix}`);
  await page.getByLabel('Problem statement').fill('Improve local service reporting.');
  await page.getByRole('button',{name:'Create workspace'}).click();
  await expect(page.getByRole('heading',{name:`Civic Challenge ${suffix}`})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button',{name:new RegExp(`Civic Challenge ${suffix}`)})).toBeVisible();
});
