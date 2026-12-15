import { test, expect } from '@playwright/test'

test('landing page exposes demo and early access', async ({ page }) => {
  await page.goto('http://127.0.0.1:3000/')
  await expect(page.getByRole('heading', { name: /Your amalgam separator records/i })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Try the live demo' }).first()).toBeVisible()
  await expect(page.getByText(/not legal advice/i)).toBeVisible()
})
