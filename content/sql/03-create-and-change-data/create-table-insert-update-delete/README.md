---
title: "CREATE TABLE, INSERT, UPDATE, DELETE"
created: 2026-12-16
updated: 2026-12-16
status: learning
tags: ["sql", "ddl-dml"]
---

# CREATE TABLE, INSERT, UPDATE, DELETE

| Covers | Status |
| --- | --- |
| CREATE TABLE, INSERT one row and many rows | Learned |
| UPDATE, DELETE | Next |

Syntax at a glance

```sql
CREATE TABLE t (col TYPE, col TYPE);
INSERT INTO t (col, col) VALUES (val, val), (val, val);
UPDATE t SET col = val WHERE condition;
```

---

### What is the CREATE TABLE syntax?

```sql
CREATE TABLE table_name (
    column1  data_type,
    column2  data_type,
    column3  data_type
);
```

| Rule | Why |
| --- | --- |
| Comma after each column | Separates columns |
| No comma after the last column | Nothing comes after it |
| One ; at the very end | Ends the command |
| One column per line | Easier to read (optional) |

```sql
CREATE TABLE restaurants (
    name       TEXT,
    city       TEXT,
    rating     NUMERIC(2,1),
    is_open    BOOLEAN,
    opened_on  DATE
);
```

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

### How do I insert several rows at once?

```sql
INSERT INTO dishes (dish_name, price)
VALUES
    ('Dosa', 80),
    ('Paneer Tikka', 220),
    ('Gulab Jamun', 60);
```

| Rule | Why |
| --- | --- |
| Each row in its own ( ) | One bracket = one row |
| Comma between rows | Separates rows |
| ; only after the last row | Ends the command |

### What's different inside the brackets of CREATE TABLE and INSERT?

| Command | Inside the first ( ) |
| --- | --- |
| CREATE TABLE | Column name and type: name TEXT |
| INSERT INTO | Column names only: name |

> [!WARNING]
> Common mistakes: writing the word "columns", putting data types inside INSERT, a comma just before ), and having fewer columns than values.

---

### What is the UPDATE syntax?

```sql
UPDATE table_name
SET column_name = new_value
WHERE condition;
```

| Part | Meaning |
| --- | --- |
| UPDATE table_name | Change rows in this table |
| SET column = value | Set this column to this value |
| WHERE condition | Only in rows that match |

> [!WARNING]
> Always write WHERE with UPDATE. Without it, every row in the table changes.

### What is the DELETE syntax?

To be learned next.
