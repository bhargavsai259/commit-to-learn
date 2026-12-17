---
title: "CREATE TABLE, INSERT, UPDATE, DELETE"
created: 2026-12-16
updated: 2026-12-17
status: learning
tags: ["sql", "ddl-dml"]
---

# CREATE TABLE, INSERT, UPDATE, DELETE

| Covers | Status |
| --- | --- |
| CREATE TABLE, DROP TABLE, INSERT, UPDATE, DELETE | Learned |

Syntax at a glance

```sql
CREATE TABLE t (col TYPE, col TYPE);
INSERT INTO t (col, col) VALUES (val, val), (val, val);
UPDATE t SET col = val WHERE condition;
DELETE FROM t WHERE condition;
DROP TABLE t;
```

---

### What is the CREATE TABLE syntax?

```sql
CREATE TABLE table_name (
    column1  data_type,
    column2  data_type
);
```

| Rule | Why |
| --- | --- |
| Comma after each column | Separates columns |
| No comma after the last column | Nothing comes after it |
| One ; at the very end | Ends the command |

```sql
-- My self-management tool
CREATE TABLE tasks (
    id        INTEGER,
    title     TEXT,
    priority  INTEGER,
    is_done   BOOLEAN,
    due_date  DATE
);
```

### How do I delete a whole table?

```sql
DROP TABLE habits;
```

| Point | Details |
| --- | --- |
| DROP TABLE | Deletes the table and all its data |
| Undo? | No, it's permanent |

### Can I create a table and fill it in one command?

```sql
CREATE TABLE test_restaurants (name, is_open) AS
VALUES ('shabad', TRUE), ('mehfil', FALSE);
```

| Point | Details |
| --- | --- |
| CREATE TABLE … AS VALUES | PostgreSQL shortcut, guesses the data types |
| CREATE TABLE … VALUES | Wrong, gives an error |
| Real tables | Use CREATE TABLE then INSERT, so I choose the types |

---

### What is the INSERT syntax?

```sql
INSERT INTO table_name (column1, column2)
VALUES (value1, value2);
```

| Part | Meaning |
| --- | --- |
| INSERT INTO table_name | Add a new row to this table |
| (column1, column2) | Column names only, no data types |
| VALUES (…) | Values in the same order as the columns |

### How do I insert several rows, with some empty values?

```sql
INSERT INTO habits (id, name, goal_per_week, is_active)
VALUES
    (2, 'Read 30 min', 5, TRUE),
    (4, 'Meditate', NULL, TRUE),
    (7, 'Journal', NULL, NULL);
```

| Rule | Why |
| --- | --- |
| Each row in its own ( ) | One bracket = one row |
| Comma between rows | Separates rows |
| NULL with no quotes | Leaves the value empty |
| Skipped columns | Become NULL automatically |

> [!WARNING]
> My mistakes: writing the word "columns", putting data types inside INSERT, a comma just before ), fewer columns than values, and a stray ' before INSERT.

---

### What is the UPDATE syntax?

```sql
UPDATE table_name
SET column_name = new_value
WHERE condition;
```

| Part | Says |
| --- | --- |
| UPDATE restaurants | Which table |
| SET rating = 4.2 | What to change ("make it") |
| WHERE name = 'shabad' | Which row |

```sql
UPDATE restaurants
SET rating = 4.2
WHERE name = 'shabad';
```

> [!WARNING]
> Always write WHERE with UPDATE. Without it, every row in the table changes.

### How do I change several columns at once?

```sql
UPDATE restaurants
SET rating = 4.8, is_open = FALSE
WHERE name = 'mehfil';
```

A comma between the changes inside SET.

### How do I change a value using maths?

```sql
UPDATE dishes
SET price = price + 10
WHERE dish_name = 'Dosa';
```

| Sign | Meaning | Example |
| --- | --- | --- |
| + | Add | price + 10 |
| \- | Subtract | price - 20 |
| \* | Multiply | price \* 2 |
| / | Divide | price / 2 |

price = price + 10 means new price = old price + 10.

---

### What is the DELETE syntax?

```sql
DELETE FROM table_name
WHERE condition;
```

| Part | Meaning |
| --- | --- |
| DELETE FROM table | Remove rows from this table |
| WHERE condition | Only the rows that match |

| You write | What happens |
| --- | --- |
| DELETE FROM restaurants WHERE name = 'shabad'; | Only shabad's rows removed |
| DELETE FROM restaurants; | Every row removed, no undo |

### What is the safe habit before DELETE?

```sql
SELECT * FROM dishes WHERE dish_name = 'Gulab Jamun';   -- 1. check
DELETE FROM dishes WHERE dish_name = 'Gulab Jamun';     -- 2. delete
```

Run SELECT first with the same WHERE, then copy that WHERE into the DELETE.

> [!WARNING]
> My mistakes: used name instead of the real column dish_name, wrote 'gulab jamun' (capitals matter), and a typo 'gulan' in the DELETE.
