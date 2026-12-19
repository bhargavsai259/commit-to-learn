---
title: "COUNT, SUM, AVG, MIN, MAX, GROUP BY"
created: 2026-12-19
updated: 2026-12-19
status: learning
tags: ["sql", "aggregates"]
---

# COUNT, SUM, AVG, MIN, MAX, GROUP BY

| Covers | Status |
| --- | --- |
| COUNT(\*), COUNT(column), SUM, AVG, MIN, MAX | Learned |
| GROUP BY | Started |
| HAVING | Next |

Syntax at a glance

```sql
SELECT COUNT(*), SUM(col), AVG(col), MIN(col), MAX(col) FROM t WHERE condition;
SELECT col, COUNT(*) FROM t GROUP BY col;
```

These are called aggregate functions: they turn many rows into one number.

---

### What are the 5 aggregate functions?

| Function | Gives | Skips NULL? |
| --- | --- | --- |
| COUNT(\*) | How many rows | Counts every row |
| COUNT(col) | How many non-empty values | Yes |
| SUM(col) | The total | Yes |
| AVG(col) | The average (total ÷ count) | Yes |
| MIN(col) | Smallest or earliest | Yes |
| MAX(col) | Largest or latest | Yes |

---

### How do I count rows?

```sql
SELECT COUNT(*) FROM habits;                           -- 8
SELECT COUNT(*) FROM habits WHERE is_active = TRUE;    -- 5
```

| Point | Details |
| --- | --- |
| Result | One number, not a list of rows |
| With WHERE | Counts only the rows that match |

### What's the difference between COUNT(\*) and COUNT(column)?

```sql
SELECT COUNT(*) FROM habits;                -- 8
SELECT COUNT(goal_per_week) FROM habits;    -- 6 (Meditate and Journal are NULL)
```

| Write | Counts |
| --- | --- |
| COUNT(\*) | All rows |
| COUNT(column) | Only rows where that column is not NULL |

> [!TIP]
> Data engineer trick: if COUNT(\*) and COUNT(column) don't match, that column has missing values.

---

### How do I get a total and an average?

```sql
SELECT SUM(goal_per_week) FROM habits;     -- 30
SELECT COUNT(goal_per_week) FROM habits;   -- 6
SELECT AVG(goal_per_week) FROM habits;     -- 5.0000000000000000
SELECT SUM(goal_per_week) / COUNT(goal_per_week) FROM habits;   -- 5
```

| Point | Details |
| --- | --- |
| AVG | Total ÷ count, NULLs skipped (not counted as 0) |
| SUM / AVG | Number columns only |

> [!WARNING]
> Whole number ÷ whole number drops the decimals in PostgreSQL: 31 / 6 = 5, not 5.17. Use AVG instead of dividing by hand.

### How do I find the smallest and largest values?

```sql
SELECT MIN(due_date) AS earliest, MAX(due_date) AS latest FROM tasks;
-- 2027-01-01 | 2027-12-31
```

| Type | MIN gives | MAX gives |
| --- | --- | --- |
| Numbers | Smallest | Largest |
| Dates | Earliest | Latest |
| Text | First alphabetically | Last alphabetically |

Use AS to give the result columns readable names.

---

### What does GROUP BY do?

```sql
SELECT column_name, COUNT(*)
FROM table_name
GROUP BY column_name;
```

| Part | Meaning |
| --- | --- |
| GROUP BY column | Put rows with the same value into one group |
| COUNT(\*) | Count the rows in each group |
| SELECT column | Show which group each count belongs to |

| Without GROUP BY | With GROUP BY |
| --- | --- |
| One number for the whole table | One number per group |

English: "How many … for each …?"
