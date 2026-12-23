const { test, expect } = require('@playwright/test');

// Before each test: restore the seed data and open the store
test.beforeEach(async ({ request, page }) => {
  const res = await request.post('/api/reset');
  expect(res.ok()).toBeTruthy();

  const cartLoaded = page.waitForResponse('**/api/cart');
  await page.goto('/');
  await cartLoaded;
});

// Adds 2 units of "Hollow Lantern" ($19.99 each) and opens the cart
async function addTwoHollowLanterns(page) {
  const card = page.getByTestId('product-card').filter({ hasText: 'Hollow Lantern' });
  await card.getByTestId('add-to-cart').click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await card.getByTestId('add-to-cart').click();
  await expect(page.getByTestId('cart-count')).toHaveText('2');

  // Opening the cart reloads it, so wait until that finishes
  const cartLoaded = page.waitForResponse('**/api/cart');
  await page.getByTestId('cart-button').click();
  await cartLoaded;
}

test('TC-22: complete a purchase', async ({ page }) => {
  await addTwoHollowLanterns(page);
  await expect(page.getByTestId('total')).toHaveText('$39.98');

  await page.getByTestId('email-input').fill('ana@example.com');
  await page.getByTestId('checkout-button').click();

  await expect(page.getByTestId('checkout-message')).toContainText('placed! Total $39.98');
  await expect(page.getByTestId('cart-count')).toHaveText('0');
});

test('TC-14: SAVE10 applies a 10% discount', async ({ page }) => {
  await addTwoHollowLanterns(page);

  await page.getByTestId('coupon-input').fill('SAVE10');
  await page.getByTestId('apply-coupon').click();

  await expect(page.getByTestId('coupon-message')).toHaveText('Coupon SAVE10 applied');
  await expect(page.getByTestId('subtotal')).toHaveText('$39.98');
  await expect(page.getByTestId('discount')).toHaveText('-$4.00');
  await expect(page.getByTestId('total')).toHaveText('$35.98');
});

// Known bug: BUG-07 in BUGS.md (search is case-sensitive)
test.fail('Search finds a game using lowercase letters', async ({ page }) => {
  await page.getByTestId('search-input').fill('pixel');

  await expect(page.getByTestId('product-title')).toHaveText(['Pixel Farmers']);
});