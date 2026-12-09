import { test, expect } from '@playwright/test'

test.describe('menu matrix', () => {
  test('classifies every dish of the outlet into one of four boxes', async ({ page }) => {
    await page.goto('/matrix')
    await expect(page.getByRole('heading', { name: 'The matrix' })).toBeVisible()
    const sections = page.locator('section.card')
    await expect(sections.first()).toBeVisible()
    const counts = await sections.first().locator('[data-testid^="count-"]').allInnerTexts()
    expect(counts).toHaveLength(4)
    const total = counts.reduce((sum, value) => sum + Number(value), 0)
    expect(total).toBeGreaterThan(0)
    await expect(sections.first().locator('svg[aria-label="menu engineering matrix"]')).toBeVisible()
  })
})
