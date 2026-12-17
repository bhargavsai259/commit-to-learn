---
title: "SELECT, WHERE, ORDER BY, LIMIT"
created: 2026-12-16
updated: 2026-12-17
status: learning
tags: ["sql", "select"]
---

# SELECT, WHERE, ORDER BY, LIMIT

| Covers | Status |
| --- | --- |
| SELECT, WHERE, comparison signs, ORDER BY, ASC/DESC, NULLS FIRST/LAST, LIMIT | Learned |

Syntax at a glance

```sql
SELECT columns FROM table WHERE column sign value ORDER BY column DESC NULLS LAST LIMIT n;
```

Order is fixed: SELECT → FROM → WHERE → ORDER BY → LIMIT.

---

### What is the SELECT syntax?

```sql
SELECT column1, column2   -- or * for all columns
FROM table_name;
```

| Part | Meaning |
| --- | --- |
| SELECT \* | Show all columns |
| SELECT col1, col2 | Show only these columns |
| FROM table | From this table |

---

### What is the WHERE syntax?

```sql
SELECT columns
FROM table_name
WHERE column_name operator value;
```

| Part of the condition | Example |
| --- | --- |
| Column | price |
| Sign | &gt; |
| Value | 100 |

### What are the comparison signs?

| English | Sign | Example |
| --- | --- | --- |
| is (equal to) | = | price = 80 |
| is not | &lt;&gt; | price &lt;&gt; 80 |
| is more than | &gt; | price &gt; 80 |
| is less than | &lt; | price &lt; 80 |
| is more than or equal to | &gt;= | price &gt;= 80 |
| is less than or equal to | &lt;= | price &lt;= 80 |

> [!TIP]
> "is" in English is = in SQL. The open mouth of &gt; and &lt; faces the bigger side.

### Do the signs work on text, dates and booleans?

| Type | Example | &gt; means |
| --- | --- | --- |
| Numbers | price &gt; 100 | Bigger |
| Text | dish_name = 'Dosa' | Later in the alphabet (rare) |
| Dates | opened_on &gt; '2024-01-01' | Later |
| BOOLEAN | is_open = TRUE | Use only = or &lt;&gt; |

| Text rule | Example |
| --- | --- |
| Capitals matter | 'dosa' is not 'Dosa' |
| Must match exactly | 'Dos' does not match 'Dosa' |

---

### What is the ORDER BY syntax?

```sql
SELECT columns
FROM table_name
ORDER BY column_name ASC;   -- or DESC
```

| Write | Sorts | Memory hook |
| --- | --- | --- |
| ORDER BY col | Small → big (default) | — |
| ORDER BY col ASC | Small → big | Ascending: going up stairs |
| ORDER BY col DESC | Big → small | Descending: coming down |

### What are NULLS FIRST and NULLS LAST?

```sql
ORDER BY rating DESC NULLS LAST;
```

| Write | Empty (NULL) values go |
| --- | --- |
| NULLS FIRST | To the top |
| NULLS LAST | To the bottom |

| PostgreSQL default | NULLs go | Why |
| --- | --- | --- |
| ORDER BY col (ASC) | Last | NULL counts as the biggest |
| ORDER BY col DESC | First | Biggest first, so NULL on top |

> [!NOTE]
> NULLS FIRST / LAST work in PostgreSQL and Oracle, not in MySQL or SQL Server.

---

### What is the LIMIT syntax?

```sql
SELECT columns
FROM table_name
ORDER BY column_name DESC
LIMIT number;
```

| Point | Details |
| --- | --- |
| LIMIT n | Show only the first n rows |
| ORDER BY + LIMIT | Gives the "top n" |

```sql
SELECT name FROM restaurants ORDER BY rating DESC NULLS LAST LIMIT 2;
```

### What order do the parts of a query go in?

| Order | Clause |
| --- | --- |
| 1 | SELECT |
| 2 | FROM |
| 3 | WHERE |
| 4 | ORDER BY |
| 5 | LIMIT |

---

### How do I see a table's schema (columns and types)?

```sql
SELECT * FROM tasks LIMIT 0;   -- column names only, no rows

SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'tasks';     -- names and data types
```

| Way | Shows |
| --- | --- |
| LIMIT 0 | Column names, 0 rows |
| information_schema.columns | Every column with its data type |
