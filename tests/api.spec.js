const { test, expect } = require('@playwright/test');

const ana = { 'X-User-Id': '1' };

// Before each test: restore the seed data and empty all carts
test.beforeEach(async ({ request }) => {
  const res = await request.post('/api/reset');
  expect(res.ok()).toBeTruthy();
});

test('TC-01: add one unit to the cart', async ({ request }) => {
  const res = await request.post('/api/cart/items', {
    headers: ana,
    data: { productId: 1, quantity: 1 },
  });
  expect(res.status()).toBe(201);

  const cart = await res.json();
  expect(cart.items).toHaveLength(1);
  expect(cart.items[0]).toMatchObject({ productId: 1, quantity: 1, unitPrice: 19.99 });
  expect(cart.total).toBe(19.99);
});

// Known bug: BUG-02 in BUGS.md (negative quantity is accepted)
test.fail('TC-09: reject a negative quantity', async ({ request }) => {
  const res = await request.post('/api/cart/items', {
    headers: ana,
    data: { productId: 1, quantity: -1 },
  });

  expect(res.status()).toBeGreaterThanOrEqual(400);
  expect(res.status()).toBeLessThan(500);
});

// Known bug: BUG-05 in BUGS.md (stock only decreases by 1)
test.fail('TC-23: stock is reduced by the quantity purchased', async ({ request }) => {
  const before = await (await request.get('/api/products/1')).json();

  await request.post('/api/cart/items', {
    headers: ana,
    data: { productId: 1, quantity: 2 },
  });
  await request.post('/api/checkout', {
    headers: ana,
    data: { email: 'ana@example.com' },
  });

  const after = await (await request.get('/api/products/1')).json();
  expect(after.stock).toBe(before.stock - 2);
});