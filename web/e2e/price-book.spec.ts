import { test, expect } from '@playwright/test'

test.describe('price book', () => {
  test('a pack price change flows into a dish cost and the price log', async ({ page }) => {
    await page.goto('/dishes/dish-shawarma')
    const before = await page.getByText(/plate cost/i).first().locator('..').innerText()

    await page.goto('/ingredients')
    await page.getByTestId('price-ing-beef').fill('1740')
    await page.getByTestId('save-ing-beef').click()
    await expect.poll(async () => page.getByTestId('price-ing-beef').inputValue(), { timeout: 15_000 }).toBe('1740')

    await page.goto('/dishes/dish-shawarma')
    const after = await page.getByText(/plate cost/i).first().locator('..').innerText()
    expect(after).not.toBe(before)

    await page.goto('/insights')
    await expect(page.getByText('Beef chuck').first()).toBeVisible()

    await page.goto('/ingredients')
    await page.getByTestId('price-ing-beef').fill('1450')
    await page.getByTestId('save-ing-beef').click()
    await expect.poll(async () => page.getByTestId('price-ing-beef').inputValue(), { timeout: 15_000 }).toBe('1450')
  })
})
