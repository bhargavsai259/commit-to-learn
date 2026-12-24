---
title: "JOIN, LEFT, RIGHT, FULL, SELF JOIN"
created: 2026-12-23
updated: 2026-12-25
status: learning
tags: ["sql", "joins"]
---

# JOIN, LEFT, RIGHT, FULL, SELF JOIN

| Covers | Status |
| --- | --- |
| JOIN (inner), aliases, JOIN with WHERE, GROUP BY, HAVING, ORDER BY | Learned |
| LEFT JOIN, finding missing rows with IS NULL | Learned |
| RIGHT JOIN, FULL JOIN | Learned (concept) |
| SELF JOIN | Learned |

Syntax at a glance

```sql
SELECT t1.col, t2.col
FROM table1 t1
JOIN table2 t2 ON t1.column = t2.column      -- or LEFT / RIGHT / FULL JOIN
WHERE condition
GROUP BY col
HAVING COUNT(*) > n
ORDER BY col DESC
LIMIT n;
```

JOIN = look up the number in the other table and bring back its details.

---

### What does JOIN do? (Swiggy example)

| customers.id | name |
| --- | --- |
| 1 | Ravi |
| 2 | Priya |
| 3 | Arjun |

| order_id | customer_id | item |
| --- | --- | --- |
| 101 | 1 | Biryani |
| 102 | 2 | Dosa |
| 103 | 1 | Pizza |

For each order, JOIN finds the customer whose id equals the order's customer_id.

| order_id | item | name |
| --- | --- | --- |
| 101 | Biryani | Ravi |
| 102 | Dosa | Priya |
| 103 | Pizza | Ravi |

Arjun never ordered, so he's missing. JOIN (also called INNER JOIN) keeps only matches.

### What is the JOIN syntax?

```sql
SELECT o.order_id, o.item, c.name
FROM orders o
JOIN customers c
  ON o.customer_id = c.id;
```

| Line | In plain English |
| --- | --- |
| FROM orders o | Start with orders, call it o |
| JOIN customers c | Bring in customers, call it c |
| ON o.customer_id = c.id | The matching rule: how the tables are linked |
| SELECT o.item, c.name | The letter before the dot says which table |

| Question | Answer |
| --- | --- |
| Is ON a = b the same as ON b = a? | Yes, = works both ways |
| Does swapping FROM and JOIN tables change rows? | No, only the column order of SELECT \* |

### What is the alias rule?

```sql
SELECT h.name, hl.done_on
FROM habits h
JOIN habit_logs hl
  ON h.id = hl.habit_id;
```

> [!WARNING]
> My mistake: gave aliases (h, hh) but wrote ON habits.id = habit_logs.habit_id. Once a table has an alias, use the alias everywhere.

| Tip | Why |
| --- | --- |
| Always prefix columns: hl.done_on | Required when both tables share a name like id |

---

### How do I use JOIN with WHERE, GROUP BY, HAVING, ORDER BY?

A JOIN is just a bigger FROM. Everything else works the same, in the same order.

```sql
SELECT c.name, COUNT(*) AS total
FROM customers c
JOIN orders o ON c.id = o.customer_id
WHERE c.name <> 'test'
GROUP BY c.name
HAVING COUNT(*) > 1
ORDER BY total DESC
LIMIT 1;
```

| My question | Key part |
| --- | --- |
| Items with customer name | JOIN … ON |
| Items for one customer | WHERE c.name = 'saketh' |
| Items per customer | GROUP BY c.name, COUNT(\*) |
| Customers with more than 1 item | HAVING COUNT(\*) &gt; 1 |
| Customer with the most items | ORDER BY COUNT(\*) DESC LIMIT 1 |

> [!WARNING]
> My mistake: used ASC for "most". Most, top, highest = DESC. Least, lowest = ASC.

### How does COUNT(\*) count items after a JOIN?

After the JOIN, each row is one order. GROUP BY makes a pile per customer, COUNT(\*) counts the rows in each pile, so it counts that customer's items.

### When do I use GROUP BY, and on what?

| Question has | Do |
| --- | --- |
| "each", "per", "for every" | GROUP BY the word after it |
| "in total" | No GROUP BY |

| Allowed in SELECT with GROUP BY | Example |
| --- | --- |
| Columns you grouped by | c.name |
| Any number of aggregates | COUNT(\*), MIN(o.order_id), STRING_AGG(o.item, ', ') |

```sql
SELECT c.name, COUNT(*) AS total_orders, STRING_AGG(o.item, ', ') AS items
FROM orders o
JOIN customers c ON o.customer_id = c.id
GROUP BY c.name;

SELECT c.name, o.item, COUNT(*)      -- group by 2 columns
FROM orders o JOIN customers c ON o.customer_id = c.id
GROUP BY c.name, o.item;
```

STRING_AGG(col, ', ') joins the text of a pile into one line (PostgreSQL only). GROUP BY without an aggregate just lists unique values (like DISTINCT).

---

### What does LEFT JOIN do?

```sql
SELECT c.name, o.item
FROM customers c
LEFT JOIN orders o
  ON c.id = o.customer_id;
```

|  | JOIN | LEFT JOIN |
| --- | --- | --- |
| Customers with orders | Kept | Kept |
| Customers with no orders | Dropped | Kept, right side is NULL |

The left table is the one after FROM. Table order matters for LEFT JOIN.

### How do I find rows with no match? (data engineer pattern)

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.order_id IS NULL;          -- customers who never ordered

SELECT name
FROM habits h
LEFT JOIN habit_logs hl ON h.id = hl.habit_id
WHERE hl.habit_id IS NULL;         -- running, Meditate, Gym, Journal, No sugar
```

Used to find missing things: customers with no orders, products never sold, habits never logged.

### What do RIGHT JOIN and FULL JOIN do?

| Join | Matched | Left rows with no match | Right rows with no match |
| --- | --- | --- | --- |
| JOIN | Yes | No | No |
| LEFT JOIN | Yes | Yes (NULL on right) | No |
| RIGHT JOIN | Yes | No | Yes (NULL on left) |
| FULL JOIN | Yes | Yes | Yes |

| Point | Details |
| --- | --- |
| RIGHT JOIN | Mirror of LEFT JOIN. Most people use LEFT JOIN and put the keep-all table first. |
| FULL JOIN | Compare two lists, find what's missing on either side (e.g. old vs new system after moving data) |

---

### What is a SELF JOIN?

A table joined to itself, when a column points to another row in the same table.

```sql
CREATE TABLE employees (
    id          INTEGER PRIMARY KEY,
    name        TEXT NOT NULL,
    manager_id  INTEGER REFERENCES employees(id)
);

INSERT INTO employees (id, name, manager_id)
VALUES (1, 'kartheek', 2), (2, 'naveen', NULL), (3, 'madhukar', 1),
       (4, 'saikiran', 1), (5, 'bhargav', 3), (6, 'raj', 1);

SELECT e.name AS employee, m.name AS manager
FROM employees e
JOIN employees m
  ON e.manager_id = m.id;     -- naveen missing (no manager); LEFT JOIN keeps him
```

| Point | Details |
| --- | --- |
| Keyword | None. It's JOIN or LEFT JOIN with the same table twice |
| What makes it self | 2 aliases on one table (e = employee copy, m = manager copy) |
| Rule | The alias whose manager_id is in ON is the employee; the alias whose id is in ON is the manager |
| FK check timing | A multi-row INSERT is checked at the end of the command, so kartheek can point to naveen added later in the same INSERT |

---

### What is the LEFT JOIN + COUNT trap?

```sql
SELECT h.name, COUNT(hl.id)          -- not COUNT(*)
FROM habits h
LEFT JOIN habit_logs hl ON h.id = hl.habit_id
GROUP BY h.name
ORDER BY COUNT(hl.id) DESC;           -- Learn SQL 3, Drink 3L water 2, Read 30 min 1, others 0
```

| Join | Count with | Why |
| --- | --- | --- |
| JOIN | COUNT(\*) | No NULL rows |
| LEFT JOIN | COUNT(right_table.column) | A no-match row is 1 row of NULLs: COUNT(\*) gives 1, COUNT(column) gives 0 |

> [!WARNING]
> My mistake: LEFT JOIN with COUNT(\*) showed never-logged habits as 1 instead of 0.

### Which join for "every X, even with no Y"?

```sql
SELECT c.name, COUNT(o.customer_id)
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
GROUP BY c.name;
```

| Question says | Use |
| --- | --- |
| Every customer, even with no orders | FROM customers LEFT JOIN orders |
| Everything from both sides, to compare | FULL JOIN |

| Row | LEFT JOIN from customers | FULL JOIN |
| --- | --- | --- |
| Order 104 with customer_id 99 (no such customer) | Skipped | Kept, shows up as a NULL customer with 1 order |

> [!WARNING]
> My mistake: used FULL JOIN for "every customer". It worked only because no order had a missing customer.

| Tip | Details |
| --- | --- |
| JOIN vs LEFT JOIN when every row matches | Same result (e.g. logs to habits, thanks to the FOREIGN KEY) |
| Self join count | SELECT m.name, COUNT(\*) FROM employees m JOIN employees n ON m.id = n.manager_id GROUP BY m.name; kartheek 3, naveen 1, madhukar 1 |

### Which LeetCode JOIN problems have I solved?

| \# | Problem | Tests |
| --- | --- | --- |
| 1378 | Replace Employee ID With The Unique Identifier | LEFT JOIN, keep people with no match |
| 1068 | Product Sales Analysis I | Simple JOIN |
| 1581 | Customer Who Visited but Did Not Make Any Transactions | LEFT JOIN + IS NULL + GROUP BY + COUNT |
| 577 | Employee Bonus | LEFT JOIN + OR … IS NULL |
| 570 | Managers with at Least 5 Direct Reports | SELF JOIN + GROUP BY + HAVING |
| 596 | Classes More Than 5 Students | GROUP BY + HAVING |

Still to try: 197 Rising Temperature, 1661 Average Time of Process per Machine, 1280 Students and Examinations (CROSS JOIN).
