---
title: "Subqueries: value, IN list, FROM table, EXISTS"
created: 2026-12-25
updated: 2027-01-01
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
| EXISTS explained word by word, performance, lookup | Learned |
| NOT EXISTS practice (7 drills), LeetCode 1045 | Learned |
| LeetCode 183 / 1978 / 176 | To do |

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

---

### How does EXISTS work? (teacher picture, no SQL)

| Students | Homework submitted |
| --- | --- |
| Ravi | Priya |
| Priya |  |

| Student | Teacher checks: is this name in the homework list? | Keep? |
| --- | --- | --- |
| Ravi | Not there | No |
| Priya | Found | Yes |

EXISTS: for each row, is there a matching row in the other list? Yes = keep, No = skip.

| Teacher's example | My tables |
| --- | --- |
| Students list | habits |
| Homework list | habit_logs |
| Is this name in the homework list? | Is this habit's id in habit_logs.habit_id? |

### What does each word of the EXISTS query mean?

```sql
SELECT h.name              -- show the name
FROM habits h              -- go down the habits list (call it h)
WHERE EXISTS (             -- keep the row only if the brackets find something
    SELECT 1               -- found-one signal, the 1 means nothing
    FROM habit_logs hl     -- search in habit_logs (call it hl)
    WHERE hl.habit_id = h.id   -- only logs for THIS habit; h.id comes from outside
);
```

| Checking | h.id | Inner query looks for | Found? | Keep? |
| --- | --- | --- | --- | --- |
| running | 1 | logs with habit_id = 1 | No | No |
| Read 30 min | 2 | logs with habit_id = 2 | Yes | Yes |
| Learn SQL | 3 | logs with habit_id = 3 | Yes | Yes |
| Meditate | 4 | logs with habit_id = 4 | No | No |

Plain English: show habit names, only where at least one log exists with this habit's id.

### What is the EXISTS fill-in-the-blanks syntax?

```sql
SELECT … FROM [list to check] a
WHERE EXISTS (               -- or NOT EXISTS for "never"
    SELECT 1 FROM [list to search] b
    WHERE b.[link column] = a.[id]
);
```

| Word | Keeps the row when |
| --- | --- |
| EXISTS | A match is found |
| NOT EXISTS | No match is found |

### Is EXISTS slow on large data (checking every row)?

No. The one-at-a-time picture is for understanding, not how PostgreSQL runs it.

| Trick | Idea |
| --- | --- |
| Hash lookup | Read the other list once into a quick-find table, then check each row instantly (about n + m, not n × m) |
| Index | Jump straight to the match, like a book index |
| Stops at first match | No need to read every matching row |
| Query planner | PostgreSQL picks the fastest way; EXISTS, IN and JOIN often run the same way. EXPLAIN shows it (Lesson 17) |

Look up = search for a matching row.

### Which LeetCode problems practise subqueries?

| \# | Problem | Try with | Status |
| --- | --- | --- | --- |
| 183 | Customers Who Never Order | NOT EXISTS, NOT IN, LEFT JOIN … IS NULL (all 3) | To do |
| 1978 | Employees Whose Manager Left the Company | NOT IN (SELECT id …) AND salary &lt; … | Solved |
| 176 | Second Highest Salary | MAX(salary) WHERE salary &lt; (SELECT MAX(salary) …), returns NULL if none | To do |
| 1045 | Customers Who Bought All Products | HAVING COUNT(DISTINCT …) = (SELECT COUNT(\*) FROM product) | Solved (fixed COUNT DISTINCT) |

COUNT(DISTINCT col) counts unique values only.

---

### What do the 3 EXISTS ideas say?

| Idea | In one line |
| --- | --- |
| 1 | c = the row I'm on right now (FROM customers c) |
| 2 | c.id carries that id into the brackets (WHERE o.customer_id = c.id) |
| 3 | EXISTS: found anything? Yes = show, No = skip |

Run the inner query by hand to see it: SELECT 1 FROM orders o WHERE o.customer_id = 1; gives rows (YES), with a no-order customer's id gives 0 rows (NO). c.id is the number I was typing by hand.

JavaScript version: customers.filter(c =&gt; orders.some(o =&gt; o.customer_id === c.id)). EXISTS = .some()

### Plain-words EXISTS syntax

```sql
SELECT what_to_show
FROM   main_table  m
WHERE  EXISTS (               -- NOT EXISTS for never / don't
         SELECT 1
         FROM   other_table  o
         WHERE  o.main_id = m.id
       );
```

Show what_to_show from main_table, only if other_table has at least one row pointing to it.

### Is SELECT 1 different from SELECT \* inside EXISTS?

| Inside EXISTS | Outside EXISTS |
| --- | --- |
| Same result, same speed: EXISTS only checks whether a row came back | SELECT \* shows all columns, SELECT 1 shows a column of 1s |

SELECT 1 is a habit that says "I only care whether a row exists".

### My EXISTS drills (all correct)

```sql
-- 1. habits logged at least once: Read 30 min, Learn SQL, Drink 3L water
SELECT name FROM habits h
WHERE EXISTS (SELECT 1 FROM habit_logs hl WHERE hl.habit_id = h.id);

-- 2. habits never logged: running, Meditate, Gym, Journal, No sugar
SELECT name FROM habits h
WHERE NOT EXISTS (SELECT 1 FROM habit_logs hl WHERE hl.habit_id = h.id);

-- 3. customers who never ordered
SELECT name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);

-- 4. employees who manage someone: naveen, kartheek, madhukar
SELECT name FROM employees e
WHERE EXISTS (SELECT 1 FROM employees e2 WHERE e.id = e2.manager_id);

-- 5. habits logged on 2026-12-22 (extra condition inside)
SELECT name FROM habits h
WHERE EXISTS (SELECT 1 FROM habit_logs hl
              WHERE hl.done_on = '2026-12-22' AND hl.habit_id = h.id);

-- 6. employees who manage nobody: saikiran, bhargav, raj
SELECT name FROM employees e
WHERE NOT EXISTS (SELECT 1 FROM employees e2 WHERE e.id = e2.manager_id);

-- 7. customers who ordered any biryani (LIKE inside)
SELECT name FROM customers c
WHERE EXISTS (SELECT 1 FROM orders o
              WHERE c.id = o.customer_id AND item LIKE '%biryani%');
```

### LeetCode 1045: Customers Who Bought All Products

Bought every product = number of different products bought equals total products.

```sql
SELECT customer_id
FROM Customer
GROUP BY customer_id
HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product);
```

> [!WARNING]
> My mistake: used HAVING COUNT(*). The Customer table can repeat a purchase (2, 6 twice), so COUNT(*) gives 2 and wrongly looks like "bought everything". COUNT(DISTINCT product_key) gives 1.

---

### LeetCode 1978: Employees Whose Manager Left the Company (solved)

Rules: salary &lt; 30000, manager_id is not NULL, and no employee exists with that manager_id.

```sql
SELECT e.employee_id
FROM Employees e
WHERE e.salary < 30000
  AND e.manager_id IS NOT NULL
  AND NOT EXISTS (
        SELECT 1
        FROM Employees m
        WHERE m.employee_id = e.manager_id
      )
ORDER BY e.employee_id;
```

| Alias | Job |
| --- | --- |
| e | The employee I'm checking right now |
| m | The copy I search to find their manager |
| m.employee_id = e.manager_id | Find the boss whose id equals this person's manager_id |

| Employee | manager_id | Manager exists in m? | Shown? |
| --- | --- | --- | --- |
| Kalel | 11 | Yes (Joziah) | No |
| Joziah | 6 | No | Yes |

| Is it efficient? | Why |
| --- | --- |
| Yes | NOT EXISTS becomes an anti-join; employee_id is the primary key (indexed); planner reorders WHERE conditions itself |

| Other ways | Note |
| --- | --- |
| manager_id NOT IN (SELECT employee_id FROM Employees) | Works here because employee_id is never NULL; also skips NULL manager_ids |
| LEFT JOIN … WHERE m.employee_id IS NULL | Same anti-join |

> [!TIP]
> Clean style: prefix every column with its alias (e.salary), simple filters first, NOT EXISTS last, one condition per line. ASC is the default.
