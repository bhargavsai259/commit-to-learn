---
title: "AND, OR, NOT, IS NULL, IN"
created: 2026-12-17
updated: 2026-12-17
status: learning
tags: ["sql", "filtering"]
---

# AND, OR, NOT, IS NULL, IN

| Covers | Status |
| --- | --- |
| AND, OR, NOT, IS NULL, IS NOT NULL | Learned |
| IN, NOT IN | Started |
| BETWEEN, LIKE | Next |

Syntax at a glance

```sql
WHERE condition1 AND condition2
WHERE condition1 OR condition2
WHERE NOT condition
WHERE column IS NULL / IS NOT NULL
WHERE column IN (value1, value2)
```

---

### What does AND do?

```sql
SELECT name, rating
FROM restaurants
WHERE rating > 4 AND is_open = TRUE;
```

| Point | Details |
| --- | --- |
| AND | "and also" |
| Row shown when | Both conditions are true |

### What does OR do?

```sql
SELECT name
FROM restaurants
WHERE city = 'Pune' OR city = 'Bengaluru';
```

| Point | Details |
| --- | --- |
| OR | "or" |
| Row shown when | At least one condition is true |

### What's the difference between AND and OR?

| Word | Row is shown when… |
| --- | --- |
| AND | Both rules are true |
| OR | Either rule is true, or both |

---

### What does NOT do?

```sql
SELECT name FROM restaurants WHERE NOT city = 'hyderabad';
```

| You write | Same as |
| --- | --- |
| WHERE NOT city = 'Pune' | WHERE city &lt;&gt; 'Pune' |
| WHERE NOT is_open = TRUE | WHERE is_open = FALSE |

| Situation | Use |
| --- | --- |
| Simple "not equal" | &lt;&gt; (shorter, more common) |
| With IN, BETWEEN, LIKE | NOT (no sign exists for those) |

> [!WARNING]
> My mistake: typed form instead of from.

---

### How do I find empty values?

```sql
SELECT * FROM habits WHERE is_active IS NULL;       -- Journal, No sugar
SELECT * FROM habits WHERE is_active IS NOT NULL;   -- 6 habits
```

| Write | Keeps rows where |
| --- | --- |
| IS NULL | The column is empty |
| IS NOT NULL | The column has a value |

> [!WARNING]
> Never use = with NULL. WHERE rating = NULL always returns no rows. Use IS NULL.

### Is 0 the same as NULL?

| Value | Found by IS NULL? | Why |
| --- | --- | --- |
| NULL | Yes | No value at all |
| 0 | No | A real number |
| '' (empty text) | No | Real text with nothing in it |
| FALSE | No | A real answer: "no" |

Think of a form: 0 means I wrote zero, NULL means I left the box blank.

---

### What does IN do?

```sql
SELECT columns
FROM table_name
WHERE column_name IN (value1, value2, value3);
```

| Long way | With IN |
| --- | --- |
| WHERE id = 2 OR id = 4 OR id = 6 | WHERE id IN (2, 4, 6) |

| Write | Means |
| --- | --- |
| IN (…) | Is one of the list |
| NOT IN (…) | Is not one of the list |
