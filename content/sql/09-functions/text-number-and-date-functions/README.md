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
| Dates: CURRENT_DATE, NOW(), EXTRACT, DATE literal, date + n, date - date | Learned |
| COALESCE, CAST | Learned |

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
| 1683 | Invalid Tweets | LENGTH | Solved |
| 620 | Not Boring Movies | %, &lt;&gt;, ORDER BY DESC | Solved |
| 1667 | Fix Names in a Table | UPPER, LOWER, SUBSTRING, concat | To do |
| 1484 | Group Sold Products By The Date | COUNT(DISTINCT), STRING_AGG | To do |
| 1661 | Average Time of Process per Machine | Self join, AVG, ROUND | To do |
| 197 | Rising Temperature | Date maths (next) | To do |
| 1251 | Average Selling Price | ROUND, BETWEEN, COALESCE (next) | To do |

1667 tip: UPPER(SUBSTRING(name, 1, 1)) followed by LOWER(SUBSTRING(name, 2)), joined with two pipes.

---

### Why is a bare '2029-12-22' not a date?

| You write | PostgreSQL sees |
| --- | --- |
| 'Gym' | Text |
| '2029-12-22' | Text that only looks like a date |
| DATE '2029-12-22' | A real date |

```sql
SELECT EXTRACT(DAY FROM DATE '2029-12-22');   -- 22
```

### How do I add days to a date?

```sql
date + number
SELECT DATE '2026-12-28' + 1;    -- 2026-12-29
SELECT DATE '2026-12-28' + 7;    -- 2027-01-04 (crosses month and year)
SELECT DATE '2026-12-28' - 1;    -- 2026-12-27
```

### How do I get the days between two dates?

```sql
date1 - date2
SELECT DATE '2026-12-28' - DATE '2026-12-20';   -- 8
SELECT CURRENT_DATE - DATE '2026-12-15';         -- days since I started SQL

SELECT done_on, CURRENT_DATE - done_on AS days_ago
FROM habit_logs;                                 -- 8, 7, 6 on 28 Dec
```

| Maths | Result type |
| --- | --- |
| date + number | A date |
| date - date | A number of days |

LeetCode 197 (Rising Temperature) uses this in a self join: today.recordDate = yesterday.recordDate + 1

### What does COALESCE do?

```sql
COALESCE(value, backup)
SELECT COALESCE(5, 0);       -- 5
SELECT COALESCE(NULL, 0);    -- 0
SELECT name, COALESCE(goal_per_week, 0) FROM habits;   -- Meditate, Journal show 0
```

### How does COALESCE fix the disappearing sentence?

```sql
SELECT name || ' – goal ' || COALESCE(goal_per_week, 0) || ' days'
FROM habits;     -- Meditate – goal 0 days (was NULL)
```

### What does CAST do?

```sql
CAST(value AS type)
value::type                   -- PostgreSQL shortcut, same thing

SELECT '2026-12-28'::DATE + 1;   -- 2026-12-29
```

| You write | Changes | Gives |
| --- | --- | --- |
| CAST('2026-12-28' AS DATE) | text to date | 2026-12-28 |
| '42'::INTEGER | text to number | 42 |
| 5::TEXT | number to text | '5' |

---

### Why is id % 2 &lt;&gt; 0 safer than id % 2 = 1?

The remainder keeps the sign of the left number (sharing sweets: owing 7 sweets in 2s leaves -1 owed).

| Number | % 2 | Odd? |
| --- | --- | --- |
| 7 | 1 | Yes |
| \-7 | \-1 | Yes |
| 6 | 0 | No |

| Check | Catches 7 | Catches -7 |
| --- | --- | --- |
| = 1 | Yes | No |
| &lt;&gt; 0 (not even) | Yes | Yes |

% on decimals: 7.5 % 2 = 1.5. Use odd/even checks on whole numbers only. MOD(id, 2) is the same as id % 2.

### LeetCode 620: Not Boring Movies (solved)

```sql
SELECT id, movie, description, rating
FROM cinema
WHERE description <> 'boring' AND id % 2 <> 0
ORDER BY rating DESC;
```
