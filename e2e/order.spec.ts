import { test, expect } from '@playwright/test'

test('place an order end to end', async ({ page }) => {
  // Go to home
  await page.goto('/')
  await expect(page).toHaveURL('/')

  // Click first available product
  const cards = page.locator('a[href^="/products/"]')
  await cards.first().click()

  // Add to cart
  await page.getByRole('button', { name: /thêm vào giỏ/i }).click()

  // Go to cart
  await page.goto('/cart')
  await expect(page.locator('text=Giỏ hàng')).toBeVisible()

  // Go to checkout
  await page.getByRole('button', { name: /đặt hàng/i }).click()

  // Fill checkout form
  await page.fill('input[type="text"]', 'Nguyen Test')
  await page.fill('input[type="tel"]', '0901234567')
  await page.fill('input[type="email"]', 'test@example.com')
  // Address is the last text input
  const inputs = page.locator('input[type="text"]')
  await inputs.last().fill('123 Test Street, HCM')

  // Submit
  await page.getByRole('button', { name: /xác nhận đặt hàng/i }).click()

  // Should land on confirmation page
  await expect(page).toHaveURL(/\/confirmation\//)
  await expect(page.locator('text=Đặt hàng thành công')).toBeVisible()
})
