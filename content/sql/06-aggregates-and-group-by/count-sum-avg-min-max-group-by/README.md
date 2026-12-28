---
title: "COUNT, SUM, AVG, MIN, MAX, GROUP BY"
created: 2026-12-19
updated: 2026-12-28
status: learning
tags: ["sql", "aggregates"]
---

# COUNT, SUM, AVG, MIN, MAX, GROUP BY

| Covers | Status |
| --- | --- |
| COUNT(\*), COUNT(column), SUM, AVG, MIN, MAX | Learned |
| GROUP BY (COUNT, SUM per group) | Learned |
| HAVING, WHERE vs HAVING, COUNT(\*) vs COUNT(column) | Learned |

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
| GROUP BY column | Put rows with the same value into one pile |
| COUNT(\*) | Count the rows in each pile |
| SELECT column | Show which pile each count belongs to |

| Without GROUP BY | With GROUP BY |
| --- | --- |
| One number for the whole table | One number per pile |

English: "How many … for each …?"

### How do I picture GROUP BY? (fruit example)

| Step | What you do | Result |
| --- | --- | --- |
| 1 | A mixed basket: apple, banana, apple, apple, banana, orange | 6 fruits |
| 2 | Make piles of the same fruit (GROUP BY) | apple pile, banana pile, orange pile |
| 3 | Count each pile (COUNT) | apple 3, banana 2, orange 1 |

### How does GROUP BY work on my habits table?

```sql
SELECT is_active, COUNT(*)
FROM habits
GROUP BY is_active;
```

Step 2, the piles:

| Pile (is_active) | Habits in it |
| --- | --- |
| TRUE | running, Read 30 min, Learn SQL, Meditate, Drink 3L water |
| FALSE | Gym |
| NULL | Journal, No sugar |

Step 3, the result:

| is_active | count |
| --- | --- |
| TRUE | 5 |
| FALSE | 1 |
| NULL | 2 |

| Line | Does |
| --- | --- |
| SELECT is_active, COUNT(\*) | Show each pile's name and its count |
| FROM habits | From the habits table |
| GROUP BY is_active | Make piles by is_active |

> [!TIP]
> Use GROUP BY when the question says "for each". The column after GROUP BY must also be after SELECT. NULLs form their own pile.

### Should I use COUNT(\*) or COUNT(column) with GROUP BY?

```sql
SELECT is_done, COUNT(is_done)
FROM tasks
GROUP BY is_done;      -- FALSE | 7 (all my tasks are not done yet)
```

| Write | For a NULL pile it shows |
| --- | --- |
| COUNT(\*) | The real number of rows |
| COUNT(column) | 0, because it skips NULLs |

Use COUNT(\*) with GROUP BY.

### Can I use SUM, AVG, MIN, MAX with GROUP BY?

```sql
SELECT is_active, SUM(goal_per_week)
FROM habits
GROUP BY is_active;
```

| is_active | sum | Why |
| --- | --- | --- |
| TRUE | 21 | 3 + 5 + 6 + 7, Meditate is NULL |
| FALSE | 4 | Gym |
| NULL | 5 | No sugar, Journal is NULL |

Any aggregate works per pile.

### What does HAVING do?

```sql
SELECT column_name, COUNT(*)
FROM table_name
GROUP BY column_name
HAVING COUNT(*) > number;
```

HAVING is a second filter that runs after the piles are made.

|  | WHERE | HAVING |
| --- | --- | --- |
| Checks | Each row | Each pile (group) |
| Runs | Before GROUP BY | After GROUP BY |
| Can use COUNT, SUM, AVG… | No | Yes |

Fruit picture: piles apple 3, banana 2, orange 1 → HAVING COUNT(\*) &gt; 1 keeps apple and banana.

### Why can't WHERE use COUNT?

```sql
WHERE COUNT(*) > 1    -- Error: no piles exist yet
HAVING COUNT(*) > 1   -- Works: piles exist, so they can be counted
```

### How did I use HAVING on my habits?

Question: show each is_active value that has more than 1 habit.

| is_active | Count | More than 1? |
| --- | --- | --- |
| TRUE | 5 | Yes |
| FALSE | 1 | No |
| NULL | 2 | Yes |

```sql
SELECT is_active, COUNT(*)
FROM habits h
GROUP BY h.is_active
HAVING COUNT(*) > 1;      -- TRUE 5, NULL 2
```

> [!WARNING]
> My mistake: I wrote COUNT(h.is_active). The NULL pile then counts as 0, so it disappeared and I got only TRUE 5. Use COUNT(\*) with GROUP BY and HAVING.

### Can I use WHERE and HAVING together?

```sql
SELECT is_active, COUNT(*)
FROM habits
WHERE goal_per_week > 3     -- 1. keep only these rows
GROUP BY is_active          -- 2. make piles
HAVING COUNT(*) > 1;        -- 3. keep only the big piles
```

### What order do all the parts go in?

| Order | Clause |
| --- | --- |
| 1 | SELECT |
| 2 | FROM |
| 3 | WHERE |
| 4 | GROUP BY |
| 5 | HAVING |
| 6 | ORDER BY |
| 7 | LIMIT |

### When do I use COUNT(\*) vs COUNT(column)?

Ask: am I counting rows, or counting filled-in values?

| Use | When the question is… | Habits example |
| --- | --- | --- |
| COUNT(\*) | How many rows / items? | 8 habits |
| COUNT(column) | How many have a value in this column? | 6 have a goal |

| Situation | Use |
| --- | --- |
| Normal counting | COUNT(\*) (default) |
| With GROUP BY / HAVING | COUNT(\*) so NULL piles count correctly |
| Finding missing data | Compare COUNT(\*) with COUNT(column) |
| "How many have a …?" | COUNT(column) |

Memory trick: \* means every row. A column name means only rows where it's filled in.

---

### Does an aggregate always need GROUP BY?

No. Without GROUP BY the whole table is one pile, so the result is always exactly 1 row.

```sql
SELECT COUNT(*) FROM habit_logs;                                  -- 1 row: 6
SELECT MIN(done_on), MAX(done_on) FROM habit_logs;                -- 1 row: 2026-12-20, 2026-12-22
SELECT COUNT(*) FROM habit_logs WHERE done_on = '2026-12-22';     -- 1 row: 3
SELECT COUNT(*) FROM habit_logs WHERE habit_id = 99;              -- 1 row: 0
```

| Situation | GROUP BY? |
| --- | --- |
| Only aggregates in SELECT | Not needed |
| A plain column next to an aggregate | Required |
| Question says each / per / for every | Yes |
| Question says in total / overall | No |

| Function on zero rows | Gives |
| --- | --- |
| COUNT(\*) | 0 |
| SUM, AVG, MIN, MAX | NULL |

### Which way does the GROUP BY rule go?

| Rule | True? |
| --- | --- |
| Plain column in SELECT must be in GROUP BY | Always |
| GROUP BY column must be in SELECT | Not required, but include it so each number has a label |

```sql
SELECT COUNT(*) FROM habit_logs GROUP BY habit_id;            -- 3, 2, 1 (no labels)
SELECT habit_id, COUNT(*) FROM habit_logs GROUP BY habit_id;  -- 3|3, 5|2, 2|1
```

### What does GROUP BY do, in two steps?

| Step | Does |
| --- | --- |
| 1\. GROUP BY | Make piles of rows with the same value |
| 2\. COUNT, MIN, MAX… | Calculate inside each pile separately |

```sql
SELECT habit_id, MIN(done_on), MAX(done_on)
FROM habit_logs
GROUP BY habit_id;     -- first and last day each habit was done
```

| Pile | COUNT(\*) | MIN(done_on) | MAX(done_on) |
| --- | --- | --- | --- |
| 3 | 3 | 20 Dec | 22 Dec |
| 5 | 2 | 21 Dec | 22 Dec |
| 2 | 1 | 22 Dec | 22 Dec |

### What does COUNT(DISTINCT col) do?

Removes repeats first, then counts.

```sql
SELECT COUNT(habit_id) FROM habit_logs;            -- 6 (3,3,3,5,5,2)
SELECT COUNT(DISTINCT habit_id) FROM habit_logs;   -- 3 (3,5,2)

SELECT done_on, COUNT(DISTINCT habit_id)
FROM habit_logs
GROUP BY done_on;     -- 20 Dec 1, 21 Dec 2, 22 Dec 3
```

Use it when a table can repeat rows and I'm counting things, not rows.

### How do I find a "did everything" group? (HAVING + one-value subquery)

```sql
SELECT done_on, COUNT(DISTINCT habit_id)
FROM habit_logs
GROUP BY done_on
HAVING COUNT(DISTINCT habit_id) = (SELECT COUNT(DISTINCT habit_id) FROM habit_logs);
-- 2026-12-22: the only day I did all 3 habits
```

| Part | Does |
| --- | --- |
| GROUP BY done_on | Pile per day |
| COUNT(DISTINCT habit_id) | Different habits that day |
| ( SELECT … ) | One value: total different habits ever (3) |
| HAVING … = … | Keep the day only if it did all of them |

Same pattern as LeetCode 1045 (customers who bought all products).

---

### HAVING revision: which piles survive HAVING COUNT(\*) &gt;= 2?

```sql
SELECT habit_id, COUNT(*)
FROM habit_logs
GROUP BY habit_id
HAVING COUNT(*) >= 2;      -- 3 | 3, 5 | 2
```

| Pile | COUNT(\*) | &gt;= 2? | Kept? |
| --- | --- | --- | --- |
| 3 | 3 | Yes | Yes |
| 5 | 2 | Yes | Yes |
| 2 | 1 | No | Removed |

### What happens when WHERE and HAVING are in one query?

```sql
SELECT habit_id, COUNT(*)
FROM habit_logs
WHERE done_on >= '2026-12-21'
GROUP BY habit_id
HAVING COUNT(*) >= 2;      -- 3 | 2, 5 | 2
```

| Order | Step | Effect |
| --- | --- | --- |
| 1 | WHERE | Removes the 20 Dec row (6 → 5 rows) |
| 2 | GROUP BY | Piles: 3 → 2 rows, 5 → 2, 2 → 1 |
| 3 | HAVING | Removes pile 2 |

Habit 3 counts 2, not 3, because WHERE removed a row before counting.

### Can HAVING use aggregates other than COUNT?

```sql
SELECT habit_id, MIN(done_on)
FROM habit_logs
GROUP BY habit_id
HAVING MIN(done_on) >= '2026-12-21';   -- habits 5 and 2 (started recently)
```

| You write | Keeps piles where |
| --- | --- |
| HAVING COUNT(\*) &gt;= 2 | 2 or more rows |
| HAVING MIN(done_on) &gt;= '2026-12-21' | The first date is recent |
| HAVING MAX(done_on) &lt; '2026-12-22' | Not done on the latest day |
| HAVING SUM(…) &gt; 10 | Total above 10 |

### How do I show names with HAVING?

```sql
SELECT h.name, COUNT(*)
FROM habit_logs hl
JOIN habits h ON hl.habit_id = h.id
GROUP BY h.name
HAVING COUNT(*) >= 2;      -- Learn SQL 3, Drink 3L water 2
```

| Order | Clause | Job |
| --- | --- | --- |
| 1 | SELECT | What to show |
| 2 | FROM … JOIN … ON | Tables glued together |
| 3 | WHERE | Remove rows |
| 4 | GROUP BY | Make piles |
| 5 | HAVING | Remove piles |
| 6 | ORDER BY | Sort |
| 7 | LIMIT | Keep the first N |
