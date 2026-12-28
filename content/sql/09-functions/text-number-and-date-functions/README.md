---
title: "Text, number and date functions"
created: 2026-12-28
updated: 2026-12-28
status: learning
tags: ["sql", "functions"]
---

# Text, number and date functions

| Covers | Status |
| --- | --- |
| Text: UPPER, LOWER, LENGTH, TRIM, concat with two pipes, SUBSTRING, REPLACE | Learned |
| Numbers: ROUND, ABS, % (remainder) | Learned |
| Dates: CURRENT_DATE, NOW(), EXTRACT, DATE literal | Learned |
| Date maths (d + n, d1 - d2), COALESCE, CAST | Next |

Syntax at a glance

```sql
FUNCTION_NAME(value)        -- use it anywhere a column can go: SELECT, WHERE, ORDER BY

SELECT name, UPPER(name), LENGTH(name) FROM habits;
SELECT name FROM habits WHERE LENGTH(name) > 8;
```

| Kind | Example | Rows in → rows out |
| --- | --- | --- |
| Aggregate (COUNT, SUM…) | COUNT(\*) | many → 1 |
| Row function (this lesson) | UPPER(name) | 8 → 8 (one result per row) |

---

### What do UPPER and LOWER do?

```sql
SELECT UPPER('gym');                     -- GYM
SELECT name, UPPER(name), LOWER(name) FROM habits;

SELECT name FROM habits
WHERE LOWER(name) LIKE 'r%';             -- running AND Read 30 min (like ILIKE)
```

| Function | Does |
| --- | --- |
| UPPER(text) | All capitals |
| LOWER(text) | All small letters, useful to match without worrying about capitals |

### What does LENGTH do?

```sql
SELECT name, LENGTH(name) FROM habits;          -- Gym 3, Read 30 min 11 (spaces count)
SELECT name FROM habits WHERE LENGTH(name) > 8; -- Read 30 min, Learn SQL, Drink 3L water
```

Same idea as LeetCode 1683 (Invalid Tweets).

### What does TRIM do, and why do data engineers use it?

```sql
SELECT TRIM('   Gym   ');     -- Gym (middle spaces stay)
```

| Value in table | = 'Gym'? |
| --- | --- |
| 'Gym' | Yes |
| 'Gym ' (hidden space) | No |
| TRIM('Gym ') | Yes |

Cleaning pattern: TRIM(LOWER(name)) removes spaces and fixes capitals together.

### How do I join text together?

```sql
SELECT 'Gym' || ' daily';                                   -- Gym daily
SELECT name || ' – goal ' || goal_per_week || ' days' FROM habits;
```

| Point | Details |
| --- | --- |
| Two pipe characters | Glue left and right text |
| Spaces | Not added for me, put them inside the quotes |

> [!WARNING]
> If any part is NULL, the whole result is NULL (Meditate's line disappeared because its goal is empty). COALESCE fixes this.

### What does SUBSTRING do?

```sql
SUBSTRING(text, start, length)
```

| You write | Gives |
| --- | --- |
| SUBSTRING('Learn SQL', 1, 5) | Learn |
| SUBSTRING('Learn SQL', 7, 3) | SQL |
| SUBSTRING('Learn SQL', 7) | SQL (no length = to the end) |
| SUBSTRING(name, 1, 3) | First 3 letters of each name |

> [!NOTE]
> SQL counts positions from 1, not 0 like JavaScript.

### What does REPLACE do?

```sql
REPLACE(text, old, new)
SELECT REPLACE('Read 30 min', 'min', 'minutes');   -- Read 30 minutes (replaces every match)
```

---

### What do ROUND and ABS do?

```sql
ROUND(number, decimals)
SELECT ROUND(4.567, 2);                       -- 4.57
SELECT ROUND(4.567);                          -- 5
SELECT ROUND(AVG(goal_per_week), 2) FROM habits;   -- 5.00 instead of 5.0000000000000000

SELECT ABS(-5);       -- 5
SELECT ABS(3 - 7);    -- 4 (a difference without the minus sign)
```

### What does % do?

| You write | Means | Gives |
| --- | --- | --- |
| 7 % 2 | 7 ÷ 2 = 3, remainder 1 | 1 |
| 8 % 2 | remainder 0 | 0 |
| id % 2 = 0 | Even | — |
| id % 2 = 1 | Odd | — |

```sql
SELECT id, name FROM habits WHERE id % 2 = 1;   -- odd ids (LeetCode 620)
```

---

### What do CURRENT_DATE and NOW() give?

| Function | Gives | Type |
| --- | --- | --- |
| CURRENT_DATE (no brackets) | 2026-12-28 | DATE |
| NOW() | 2026-12-28 13:02:45+05:30 | TIMESTAMP |

They read the computer's clock. +05:30 is the time zone (India, 5h30 ahead of UTC). See it with SHOW timezone;

### What does EXTRACT do?

```sql
EXTRACT(part FROM date)
SELECT done_on, EXTRACT(DAY FROM done_on) FROM habit_logs;   -- 20, 21, 22
```

| Part | For 2026-12-22 |
| --- | --- |
| YEAR | 2026 |
| MONTH | 12 |
| DAY | 22 |
| DOW (0 = Sunday) | 2 |

### Why did EXTRACT(DAY FROM '2029-12-32') fail?

| Problem | Fix |
| --- | --- |
| December has 31 days, day 32 doesn't exist | Use a real date |
| A bare '2029-12-22' is just text; EXTRACT needs a real date | DATE '2029-12-22' or '2029-12-22'::DATE |

```sql
SELECT EXTRACT(DAY FROM DATE '2029-12-22');   -- 22
```

A DATE column like done_on doesn't need this.

---

### Which LeetCode problems use these functions?

| \# | Problem | Uses | Status |
| --- | --- | --- | --- |
| 1683 | Invalid Tweets | LENGTH | To do |
| 620 | Not Boring Movies | %, &lt;&gt;, ORDER BY DESC | To do |
| 1667 | Fix Names in a Table | UPPER, LOWER, SUBSTRING, concat | To do |
| 1484 | Group Sold Products By The Date | COUNT(DISTINCT), STRING_AGG | To do |
| 1661 | Average Time of Process per Machine | Self join, AVG, ROUND | To do |
| 197 | Rising Temperature | Date maths (next) | Later |
| 1251 | Average Selling Price | ROUND, BETWEEN, COALESCE (next) | Later |

1667 tip: UPPER(SUBSTRING(name, 1, 1)) followed by LOWER(SUBSTRING(name, 2)), joined with two pipes.
