import { test, expect } from '@playwright/test'

test.describe('overview', () => {
  test('shows the group economics from real data', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Kitchen economics' })).toBeVisible()
    const kpis = page.locator('section.card').first()
    await expect(kpis.getByText('net sales', { exact: true })).toBeVisible()
    await expect(kpis.getByText('food cost', { exact: true })).toBeVisible()
    await expect(kpis.getByText('gross margin', { exact: true })).toBeVisible()
    await expect(page.getByRole('cell', { name: 'Mise Zamalek' })).toBeVisible()
    await expect(page.getByRole('cell', { name: 'Mise Maadi' })).toBeVisible()
    const alertRows = page.locator('ul li', { hasText: 'EGP' })
    expect(await alertRows.count()).toBeGreaterThan(0)
  })

  test('navigation reaches every screen', async ({ page }) => {
    const routes = ['/', '/dishes', '/ingredients', '/suppliers', '/matrix', '/insights']
    for (const route of routes) {
      const response = await page.goto(route)
      expect(response?.status(), route).toBe(200)
      await expect(page.locator('h1')).toBeVisible()
    }
  })
})
