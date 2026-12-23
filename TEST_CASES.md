# Test Cases: Cart + Coupon + Checkout

**Setup for every case:** restore the data with "POST /api/reset" and use user 1 (`X-User-Id: 1`).

**Test data:** product 1, "Hollow Lantern", price $19.99, stock 25 (after a reset).

**Priority:** P1 = blocks the release, P2 = important, P3 = minor.

## Cart

| ID | Type | Priority | Level | Scenario | Expected result |
|---|---|---|---|---|---|
| TC-01 | Happy path | P1 | UI + API | Add 1 unit of product 1 | Item is in the cart; subtotal and total are $19.99 |
| TC-02 | Happy path | P2 | UI | Add 2 units of one game and 1 of another | Cart counter shows 3 (units, not products) |
| TC-03 | Happy path | P1 | UI + API | Change the quantity from 1 to 2 | Subtotal is $39.98 |
| TC-04 | Happy path | P2 | UI + API | Remove the only item | Cart is empty; counter and total are 0 |
| TC-05 | Boundary | P1 | API | Add 25 units (exact stock) | Accepted |
| TC-06 | Boundary | P1 | API | Add 26 units (stock + 1) | 4xx with a clear message; cart unchanged |
| TC-07 | Boundary | P1 | API | Add 20 units, then 6 more | Second request is rejected; cart stays at 20 |
| TC-08 | Boundary | P1 | API | Add quantity 0 | 4xx; cart unchanged |
| TC-09 | Negative | P1 | API | Add quantity -1 | 4xx; cart unchanged. **Fails: BUG-02** |
| TC-10 | Negative | P2 | API | Add quantity 1.5, then "abc" | 4xx for both; cart unchanged |
| TC-11 | Negative | P1 | API | Update an item to 0, -1 and 26 | 4xx for each; quantity unchanged |
| TC-12 | Negative | P1 | UI + API | Add a game with stock 0 | UI prevents it; API returns 4xx |
| TC-13 | Negative | P2 | API | Add a product that does not exist | 4xx with a clear message |

## Coupons

| ID | Type | Priority | Level | Scenario | Expected result |
|---|---|---|---|---|---|
| TC-14 | Happy path | P1 | UI + API | Apply SAVE10 to 2 units of product 1 | Subtotal $39.98, discount $4.00, total $35.98 |
| TC-15 | Happy path | P1 | API | Apply SAVE10 to a cart with several different games | Discount is 10% of the whole subtotal, not of one item. **Fails: BUG-06** |
| TC-16 | Happy path | P2 | API | Apply WELCOME5 | Discount is 5% of the whole subtotal |
| TC-17 | Happy path | P2 | API | Apply "save10" in lowercase | Accepted, same discount as SAVE10 |
| TC-18 | Happy path | P2 | UI + API | Remove an applied coupon | Discount is 0; total equals subtotal |
| TC-19 | Boundary | P1 | API | Apply SAVE10, then change the quantity | Discount is recalculated from the new subtotal |
| TC-20 | Negative | P1 | UI + API | Apply LAUNCH50 (expired 2026-10-31) | Rejected with a clear message; total unchanged |
| TC-21 | Negative | P2 | API | Apply an unknown code, then an empty code | 4xx for both; total unchanged |

## Checkout

| ID | Type | Priority | Level | Scenario | Expected result |
|---|---|---|---|---|---|
| TC-22 | Happy path | P1 | UI + API | Buy 2 units of product 1 with a valid email | Order is created with the correct items and total |
| TC-23 | Happy path | P1 | API + DB | Check stock after TC-22 | Stock goes from 25 to 23 |
| TC-24 | Happy path | P1 | UI + API | Check out with SAVE10 applied | Order total = subtotal - discount, same as in the cart |
| TC-25 | Happy path | P2 | UI | Open the order history after buying | New order is listed with the correct total, shown in USD with 2 decimals |
| TC-26 | Boundary | P1 | API | Buy all 25 units | Order is created; stock is 0; the game can no longer be added |
| TC-27 | Negative | P1 | API | Check out without an email | 4xx with a clear message, no internal details. **Fails: BUG-13** |
| TC-28 | Negative | P1 | UI + API | Use invalid emails: "abc", "abc@", "@example.com" | 4xx for each; no order created; stock unchanged |
| TC-29 | Negative | P1 | API | Check out with an empty cart | 4xx; no order created |
| TC-30 | Negative | P1 | API | Users 1 and 2 each have 25 units in their cart; both check out | First succeeds; second is rejected; stock never goes below 0 |
| TC-31 | Negative | P1 | API | Request the new order as user 2 | 404; no order data returned. **Related: BUG-01** |

---

## Regression suite on every PR

I would keep the PR suite small, fast and stable, so the team trusts it.

**Include:**

- One complete UI purchase: add to cart, apply a coupon, check out, see the order (TC-22, TC-24, TC-25).
- API checks for quantity rules, coupons, totals and stock (TC-05 to TC-09, TC-14, TC-15, TC-20, TC-23), because they are fast and cover the main money and data risks.
- Order privacy between users (TC-31), and a test for each fixed Critical or High bug.

**Leave out:**

- The full browser and mobile matrix: run it nightly or before a release.
- Visual and layout checks, and every invalid-input variation: they are slower or add little per PR.
- Exploratory testing: it needs human judgment.
