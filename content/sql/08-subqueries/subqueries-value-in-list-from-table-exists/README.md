---
title: "Subqueries: value, IN list, FROM table, EXISTS"
created: 2026-12-25
updated: 2026-12-25
status: learning
tags: ["sql", "subqueries"]
---

# Subqueries: value, IN list, FROM table, EXISTS

| Covers | Status |
| --- | --- |
| Subquery returning one value (compare with = &gt; &lt;) | Learned |
| Subquery returning a list (IN, NOT IN, NULL trap) | Learned |
| Subquery returning a table (FROM … alias) | Learned |
| EXISTS, correlated subquery, SELECT 1 | Learned |
| NOT EXISTS practice | Next |

Syntax at a glance

```sql
WHERE col > (SELECT AVG(col) FROM t)                  -- one value
WHERE id IN (SELECT other_id FROM t2)                 -- a list
FROM (SELECT … GROUP BY …) t                          -- a table, alias needed
WHERE EXISTS (SELECT 1 FROM t2 WHERE t2.x = t1.x)     -- yes/no per row
```

A subquery is a query inside another query, always in brackets. The inner one runs first and its answer is used by the outer one.

---

### When do I need a subquery?

When I'd normally need 2 steps: first find something, then use it.

| The question says… | Inner query finds | Shape |
| --- | --- | --- |
| above / below the average | The average | One value |
| the highest / lowest / latest | MAX or MIN | One value |
| that appear in the other table | List of ids | List with IN |
| that never appear / have no … | List of ids | List with NOT IN, or NOT EXISTS |

| I need | Use |
| --- | --- |
| Columns from both tables in the result | JOIN |
| Only to filter one table using the other | Subquery (IN / EXISTS) or JOIN |
| A calculated value to compare against | Subquery |

Quick test: if I think "first I need to find …, then", the "find" part is the inner query.

### What shapes can a subquery return?

| Shape | Used with | Wrong shape gives |
| --- | --- | --- |
| One value | = &gt; &lt; | Error if it returns many rows |
| A list (one column) | IN, NOT IN | Error if it returns 2 columns |
| A whole table | FROM ( … ) alias | Error without alias (PostgreSQL 15 and older, MySQL) |

---

### How do I compare with one value?

```sql
SELECT AVG(goal_per_week) FROM habits;     -- 5 (check the inner query first)

SELECT * FROM habits
WHERE goal_per_week > (SELECT AVG(goal_per_week) FROM habits);
-- Learn SQL (6), Drink 3L water (7)
```

| Step | What happens |
| --- | --- |
| 1 | Inner gives 5 |
| 2 | Outer becomes WHERE goal_per_week &gt; 5 |

### How do I use a list with IN and NOT IN?

```sql
SELECT name FROM habits
WHERE id IN (SELECT habit_id FROM habit_logs);       -- Read 30 min, Learn SQL, Drink 3L water

SELECT name FROM habits
WHERE id NOT IN (SELECT habit_id FROM habit_logs);   -- running, Meditate, Gym, Journal, No sugar
```

Duplicates in the inner list don't matter; each habit shows once.

> [!WARNING]
> NOT IN trap: if the inner list has even one NULL, NOT IN returns 0 rows. Add WHERE habit_id IS NOT NULL inside, or use NOT EXISTS / LEFT JOIN … IS NULL.

### How do I use a subquery as a table in FROM?

```sql
SELECT name, total
FROM (
    SELECT h.name, COUNT(*) AS total
    FROM habits h
    JOIN habit_logs hl ON h.id = hl.habit_id
    GROUP BY h.name
) t
WHERE t.total >= 2;          -- Learn SQL 3, Drink 3L water 2
```

| Point | Details |
| --- | --- |
| Alias (t) | Optional only in PostgreSQL 16+. Always add it: works everywhere and lets me write t.total |
| Same as | HAVING COUNT(\*) &gt;= 2 here; FROM subqueries lead into CTEs (WITH) |

---

### What does SELECT 1 FROM table do?

| Query | Result |
| --- | --- |
| SELECT 1; | One row: 1 |
| SELECT 1 FROM habit_logs; | One 1 per row (6 rows of 1), no real data |

Inside EXISTS only "did any row come back?" matters, so SELECT 1, SELECT \* and SELECT habit_id all behave the same. SELECT 1 is the common habit.

### What does EXISTS do? (tiny example)

| habits.id | name |
| --- | --- |
| 1 | Gym |
| 2 | Read |

| habit_logs.habit_id | done_on |
| --- | --- |
| 2 | 22 Dec |
| 2 | 23 Dec |

| Habit | Is there a log with this id? | Shown? |
| --- | --- | --- |
| Gym (1) | No match | No |
| Read (2) | Match found, stops at first one | Yes |

```sql
SELECT h.name
FROM habits h
WHERE EXISTS (
    SELECT 1
    FROM habit_logs hl
    WHERE hl.habit_id = h.id      -- uses h from outside: correlated subquery
);
```

| Line | Does |
| --- | --- |
| FROM habits h | Go through each habit one at a time |
| WHERE EXISTS ( … ) | Ask "is there a match?" |
| WHERE hl.habit_id = h.id | h.id changes for each habit, so the inner query runs once per outer row |

Memory hook: EXISTS is a doorbell check. Someone answers = yes. You don't count the people inside.

### When do I use EXISTS / NOT EXISTS?

| Situation | Question | Use |
| --- | --- | --- |
| Habit app | Habits done at least once | EXISTS |
| Habit app | Habits never done (reminders) | NOT EXISTS |
| Swiggy | Customers who ever ordered | EXISTS |
| Online shop | Products never sold | NOT EXISTS |
| Data engineering | Insert a row only if it isn't already in the warehouse | NOT EXISTS |

| I want | Use |
| --- | --- |
| Yes/no: does it have any? | EXISTS / NOT EXISTS (stops at first match, fast, NULL-safe) |
| How many | JOIN + COUNT |
| Details from the other table | JOIN |
