# SQL validation

Run against "data/store.db" (SQLite). Order 1 is seed data; orders 2-7 were created during testing.

## 1. Orders where total does not equal SUM(quantity × unit_price) − discount

```sql
SELECT o.id, o.total,
       ROUND(COALESCE(SUM(oi.quantity * oi.unit_price), 0) - o.discount, 2) AS expected_total
FROM orders o
LEFT JOIN order_items oi ON oi.order_id = o.id
GROUP BY o.id
HAVING ABS(o.total - (COALESCE(SUM(oi.quantity * oi.unit_price), 0) - o.discount)) >= 0.005;
```

**Result:** 0 rows. All 7 orders match. The 0.005 tolerance avoids false differences from decimal rounding.

---

## 2. Was the stock reduced correctly after a UI order?

Before the order:

```sql
SELECT id, title, stock FROM products WHERE id = 1;
```

**Result:** stock = 23.

After ordering 5 units of "Hollow Lantern" in the UI (23 is the stock from the first query):

```sql
SELECT o.id AS order_id, p.title,
       23 AS stock_before,
       oi.quantity AS units_ordered,
       23 - oi.quantity AS expected_stock,
       p.stock AS actual_stock,
       CASE WHEN p.stock = 23 - oi.quantity THEN 'OK' ELSE 'WRONG' END AS result
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
WHERE o.id = (SELECT MAX(id) FROM orders) AND p.id = 1;
```

**Result:** the stock was not reduced correctly. Order 7 had 5 units, but the stock dropped by only 1 (23 to 22 instead of 18). See BUG-05.

| order_id | title | stock_before | units_ordered | expected_stock | actual_stock | result |
|---|---|---|---|---|---|---|
| 7 | Hollow Lantern | 23 | 5 | 18 | 22 | WRONG |

---

## 3. Order items with a quantity ≤ 0

```sql
SELECT oi.id, oi.order_id, p.title, oi.quantity, oi.unit_price, o.total
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
WHERE oi.quantity <= 0;
```

**Result:** 1 row, created through the API while testing BUG-02.

| id | order_id | title | quantity | unit_price | total |
|---|---|---|---|---|---|
| 11 | 6 | Hollow Lantern | -1 | 19.99 | -19.99 |
