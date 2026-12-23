# Bug report: Pixel Market

**Preconditions**
- Node.js 22.13 or later is installed.
- The app is running ("npm start") at http://localhost:3000.

## BUG-01: A user can view another user's order.
- **Severity:** Critical - Any user can see another customer's email, purchases and totals by changing the order ID.
- **Environment:** API, Postman

**Steps to reproduce**
1. With the app running, restore the original data:
   - POST: http://localhost:3000/api/reset
2. Request order 1, which belongs to Ben Carter (user 2), as Ana Gomez (user 1):
   - GET: http://localhost:3000/api/orders/1
   - Header: X-User-Id = 1
3. Check the response.

**Expected:** The request is refused (404 "Not found"- "error": "Order not found") and no order data is returned.

**Actual:** Ben's order is returned (200 OK), including his email address (ben@example.com), the products and the total.

**Evidence:** ![User 1 receives user 2's order](evidence/api-other-user-order.png)

---

## BUG-02: Cart API accepts a negative quantity, resulting in a negative total.
- **Severity:** Critical - A customer can complete an order with a total below $0, which corrupts order and sales data.
- **Environment:** API, Postman

**Steps to reproduce**
1.  With the app running, restore the original data:
   - POST: http://localhost:3000/api/reset
2. Add a product with a negative quantity to the cart:
   - POST: http://localhost:3000/api/cart/items
   - Header: X-User-Id = 1
   - Body (JSON): { "productId": 1, "quantity": -1 }
3. Check the response: 201 Created, with quantity -1 and total -19.99.
4. Check out:
   - POST: http://localhost:3000/api/checkout
   - Header: X-User-Id = 1
   - Body (JSON): { "email": "you@example.com" }
5. Check the response.

**Expected:** Step 2 is rejected with a 4xx status and a clear error message, because quantity must be a whole number ≥ 1. The item is not added and no order can be created from it.

**Actual:** Both requests return 201 Created. An order is created for "Hollow Lantern" with quantity -1, and its subtotal and total are both -19.99.

**Evidence:** 
![Cart with a negative quantity](evidence/api-cart-negative-quantity.png)
![Order created with a negative total](evidence/api-checkout-negative-order.png)

---

## BUG-03: Customers can order more units from what it is in stock.
- **Severity:** Critical - The store accepts orders it can't fulfil and charges for units that don't exist.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Restore the original data by running npm.cmd run reset.
2. Navigate to the Pixel Market web store (http://localhost:3000).
3. Check that "Echoes of Ash" shows "8 left".
4. Add it to the cart and open the cart.
5. Change the quantity to 10 and press Tab.
6. Enter a valid email address and click "Place order".

**Expected:** The quantity can not exceed the 8 units available, and an order for 10 is not accepted. 

**Actual:** The cart accepts a quantity of 10, calculates the total for 10 units and places the order.

**Evidence:** 
![Cart accepts 10 units, more than the available stock](evidence/order-more-than-stock.png)

![Order for 10 units placed, total $399.90](evidence/order-more-than-stock-placed.png)

---

## BUG-04: Expired coupons are not rejected.
- **Severity:** Critical - Customers can get a discount that has ended, so the store loses money on each of those orders.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Navigate to the Pixel Market web store (http://localhost:3000). 
2. Sign in. You can use any of the users created for testing: Ana Gomez, Ben carter or Chen Wei. 
3. Go to the main page. 
4. Click "Add to cart" on any game that is in stock. 
5. Open the cart. 
6. Enter the code "LAUNCH50" and click "Apply". 
7. Check the message, discount and total.

**Expected:** The coupon is rejected because it expired on October 31, 2026, and the total does not change. 

**Actual:** The message "Coupon LAUNCH50 applied" appears, and a discount is subtracted from the total.

**Evidence:** ![Coupon LAUNCH50 applied](evidence/expired-coupons-not-rejected.png)

---

## BUG-05: Stock decreases by only 1, whatever quantity is ordered.
- **Severity:** Critical - The stock becomes inaccurate, so the store can sell units it no longer has.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Restore the original data by running npm.cmd run reset. 
2. Navigate to the Pixel Market web store (http://localhost:3000). 
3. Check that "Hollow Lantern" shows "25 left". 
4. Add it to the cart and open the cart. 
5. Change the quantity to 5 and press Tab. 
6. Enter a valid email address and click "Place order". 
7. Check the stock of "Hollow Lantern". 

**Expected:** The stock for "Hollow Lantern" displays 20 left.

**Actual:** The stock for "Hollow Lantern" displays 24 left.

**Evidence:**
![Stock before placing the order](evidence/stock-before-placing-the-order.png)

![Stock after placing the order](evidence/stock-after-placing-the-order.png)

---

## BUG-06: Coupon discount applies only to the first game in the cart.
- **Severity:** High - Customers with more than one game in the cart pay more than they should, but the purchase can still be completed.
- **Environment:** Chromium 161.0.8219.4 (Playwright), Windows, desktop 1365 x 911

**Steps to reproduce**
1. Restore the original data by running npm.cmd run reset.
2. Navigate to the Pixel Market web store (http://localhost:3000).
3. Add "Hollow Lantern" ($19.99) to the cart.
4. Add "Echoes of Ash" ($39.99) to the cart.
5. Open the cart, enter the code "SAVE10" and click "Apply".
6. Check the discount and the total.

**Expected:** The 10% discount applies to the whole subtotal of $59.98: discount $6.00, total $53.98.

**Actual:** The discount is $2.00, which is 10% of "Hollow Lantern" only, and the total is $57.98. If "Echoes of Ash" is added first, the discount is $4.00 instead.

**Evidence:** ![SAVE10 discounts only the first game](evidence/coupon-discount-first-item-only.png)

---

## BUG-07: Search is case-sensitive.
- **Severity:** Medium. Search can miss games that exist, but users can still find them by browsing or using the exact capitalization.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Navigate to the Pixel Market web store (http://localhost:3000). 
2. Sign in. You can use any of the users created for testing: Ana Gomez, Ben carter or Chen Wei. 
3. Once on the main page, in the search bar, type a game or developer's name such as Pixel. 
4. Validate that "Pixel Farmers" appears. 
5. Clear the search bar and type "pixel" or "sunny byte". 

**Expected:** The user should be able to search for a game by its title or developer, regardless of whether they use capital or lowercase letters.   

**Actual:** When the user searches for a game by its title or developer using only lowercase letters, no results are displayed.

**Evidence:** ![Using lowercase does not display data](evidence/search-is-case-sensitive.png)

---

## BUG-08: Price sorting shows products in the wrong order.
- **Severity:** Medium. Customers can't reliably compare games by price, but they can still browse and buy them.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Navigate to the Pixel Market web store (http://localhost:3000). 
2. Sign in. You can use any of the users created for testing: Ana Gomez, Ben carter or Chen Wei. 
3. Once on the main page, click on the sorting selector. 
5. Select "Price: low to high". 
6. Check the order of the prices. 
7. Select "Price: high to low" and check the order again. 

**Expected:** Prices are sorted by numeric value, from lowest to highest or highest to lowest, according to the selected option.    

**Actual:** Prices are out of order in both options. For example, in "Price: low to high", $100.00 appears immediately after $0.99.

**Evidence:** 
![Price high to low shows prices out of order](evidence/sort-price-high-to-low.png)

![Price low to high shows prices out of order](evidence/sort-price-low-to-high.png)

---

## BUG-09: Some games appear duplicated.
- **Severity:** Medium. The duplicate is confusing and affects browsing, but users can still find and buy games.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Navigate to the Pixel Market web store (http://localhost:3000). 
2. Sign in. You can use any of the users created for testing: Ana Gomez, Ben carter or Chen Wei. 
3. Go to the main page. 
4. Sort the results using each option in the sorting menu. 
5. Go through all the pages and validate the games shown on each one. 

**Expected:** Each product appears exactly once across all pages, with every sorting option. 

**Actual:** Some games appear twice, and which game is duplicated depends on the sorting option.
- Title A-Z: "Mushroom Mayhem" (pages 1 and 2) 
- Title Z-A: " Pixel Farmers" (pages 1 and 2) 
- Price: low to high: " Paper Knights " (pages 1 and 2) 
- Price: high to low: " Starlight Courier" (pages 1 and 2) 
- Top rated: " Pixel Farmers" (pages 1 and 2) 

**Evidence:** 
![Mushroom Mayhem as the last game on page 1](evidence/pagination-page-1.png)

![Mushroom Mayhem as the first game on page 2](evidence/pagination-page-2.png)

---

## BUG-10: Cart counter does not update after removing products.
- **Severity:** Medium. The counter shows the wrong number of items, which can confuse users, but the products are removed from the cart.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Navigate to the Pixel Market web store (http://localhost:3000). 
2. Sign in. You can use any of the users created for testing: Ana Gomez, Ben carter or Chen Wei. 
3. Go to the main page. 
4. Click "Add to cart" on any game that is in stock. 
3. Open the cart. 
5. Remove all products.  
6. Validate that the Cart button displays (0).

**Expected:** When products are removed from the cart, the cart button should display (0).   

**Actual:** The "Cart" button still shows the previous number until the page is refreshed.

**Evidence:** ![Cart counter does not display correct data](evidence/cart-counter-does-not-update.png)

---

## BUG-11: Applied coupon is not shown after a refresh and can not be removed.
- **Severity:** Medium. Users can't tell why they're getting a discount, and can't remove the coupon from the screen.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Navigate to the Pixel Market web store (http://localhost:3000). 
2. Add "Hollow Lantern" to the cart and open the cart. 
3. Enter "SAVE10" and click "Apply". 
4. Refresh the page and open the cart again. 

**Expected:** The cart shows that the coupon "SAVE10" is applied and offers a way to remove it.  

**Actual:** A $2.00 discount is applied, but no coupon name, message or remove option is shown.

**Evidence:** ![Coupon functionality is incorrect](evidence/coupon-is-not-removed.png)


---

## BUG-12: Checkout accepts invalid email addresses.
- **Severity:** Medium. Orders can be placed with an unusable address, so the customer may never get the receipt.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Navigate to the Pixel Market web store (http://localhost:3000). 
2. Add any game that is in stock to the cart and open the cart. 
3. In "Email for receipt", type ana.gomez@email 
4. Click "Place order". 

**Expected:** An "Invalid email" message appears and no order is placed.  

**Actual:** The order is placed successfully. 

**Evidence:** ![Invalid email accepted when placing orders](evidence/invalid-emai-accepted.png)

---

## BUG-13: Invalid requests return 500 and expose the server stack trace.
- **Severity:** Medium - No data is lost, but internal file paths and code details are exposed to the client.
- **Environment:** API, Postman

**Steps to reproduce**
1. With the app running, restore the original data:
   - POST: http://localhost:3000/api/reset
2. Add a product to the cart:
   - POST: http://localhost:3000/api/cart/items
   - Header: X-User-Id = 1
   - Body (JSON): { "productId": 1, "quantity": 1 }
3. Check out without an email in the body:
   - POST: http://localhost:3000/api/checkout
   - Header: X-User-Id = 1
   - Body (JSON): {}
4. Check the response.

**Expected:** The request is rejected with a (404 "Not found").

**Actual:** The API returns 500 Internal Server Error. The response contains "Cannot read properties of undefined (reading 'trim')" and a stack trace with the server's file paths.

**Also occurs with:** malformed JSON in the body, for example a missing comma. The API returns 500 with "Expected ',' or '}' after property value in JSON" and a stack trace.

**Evidence:**
![Checkout without an email in the body returns 500 and a stack trace](evidence/api-checkout-missing-email-500.png)

![Malformed JSON returns 500 and a stack trace](evidence/api-malformed-json-500.png)

---

## BUG-14: Cart subtotal is not shown with 2 decimals.
- **Severity:** Low. The total is correct, but the long number looks broken and may reduce customers' trust.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Navigate to the Pixel Market web store (http://localhost:3000). 
2. Add "Bubble Blasters", "Mushroom Mayhem" and "Deep Tide" to the cart. 
3. Open the cart. 
4. Change the quantity of "Deep Tide" to 12 and press Tab. 
5. Check the subtotal. 

**Expected:** All amounts are shown in USD with exactly 2 decimals: $162.36. 

**Actual:** Some amount are shown with more than 2 decimals. The subtotal is shown as $162.35999999999999. 

**Evidence:** ![Subtotal shows more than 2 decimals](evidence/incorrect-amount.png)

---

## BUG-15: "Coupon applied" message stays after changing users.
- **Severity:** Low. It misleads users into thinking they have a discount, although the total shown has none.
- **Environment:** Chrome Version 159.0.8154.113, Windows, desktop v '1365 x 911'

**Steps to reproduce**
1. Navigate to the Pixel Market web store (http://localhost:3000). 
2. Sign in as Ben Carter. 
3. Add "Bubble Blasters" to the cart and open the cart. 
4. Enter "SAVE10" and click "Apply". 
5. Click "Remove" to empty the cart. 
6. In "Signed in as", select Ana Gomez. 
7. Add "Bubble Blasters" and check the cart. 

**Expected:** No coupon message appears, because Ana has not applied a coupon. 

**Actual:** "Coupon SAVE10 applied" is still shown, with a discount of $0.00. It disappears when the page is refreshed. 

**Evidence:** ![Coupon applied message stays](evidence/coupon-data-remains.png)