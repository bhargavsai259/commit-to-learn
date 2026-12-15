---
title: "Setup & First Queries"
created: 2026-12-15
updated: 2026-12-15
status: learning
tags: ["postgresql", "dbeaver", "basics"]
---

---

# SQL – Lesson 1: Setup & First Queries

| Category | SQL |
| --- | --- |
| Tools | PostgreSQL + DBeaver |

---

## 1. The Tools

### What is the difference between PostgreSQL and DBeaver?

| Tool | What it is | Analogy |
| --- | --- | --- |
| PostgreSQL | The **database**: stores data and runs queries | Kitchen |
| DBeaver | The **app** where I type SQL and see results | Order counter |
| psql | PostgreSQL's command-line tool | Phone order |

| Key point | I need both: PostgreSQL does the work, DBeaver is where I write SQL |
| --- | --- |

### How do I connect DBeaver to my local PostgreSQL?

| Field | Value |
| --- | --- |
| Host | `localhost` |
| Port | `5432` |
| Database | `postgres` |
| Username | `postgres` |
| Password | Set during PostgreSQL install |

| Step | Action |
| --- | --- |
| 1 | Plug icon with **+** → PostgreSQL → Next |
| 2 | Fill the fields above |
| 3 | **Test Connection** (download drivers if asked) → Finish |

### How do I open the SQL editor and run a query?

| Action | Shortcut |
| --- | --- |
| New SQL script | **Ctrl + \]** (select the connection first) |
| Run the current line | Ctrl + Enter** |
| Results | Show in the bottom panel |

> \[!WARNING\] Always check the toolbar box (e.g. **public@learn_sql**) before running anything. It shows which database the SQL runs in. Never practise on the work database (`squeez_platform`).

---

## 2. First Queries

### What does SELECT do?

| Part | Meaning |
| --- | --- |
| `SELECT` | Ask the database to give something back (most-used SQL word) |
| `'text'` | xt always goes in **single quotes** |
| `;` | Ends the command |

```sql
SELECT 'Hello, SQL!';   -- returns: Hello, SQL!
SELECT 5 + 3;           -- returns: 8
```

### Why does the column say ?column? and how do I name it?

| Item | Details |
| --- | --- |
| Why | I didn't give the result column a name |
| Fix | Use `AS` to give it a name (an **alias**) |

```sql
SELECT 'Hello, SQL!' AS greeting;
```

---

## 3. Databases

### How do I list all databases?

```sql
SELECT datname FROM pg_database;
```

| Database | What it is |
| --- | --- |
| `postgres` | Default database |
| `template0`, `template1` | ternal templates. Ignore and **never delete** |
| `squeez_platform` | cal copy of the work app. **Don't practise here** |

| DBeaver way | ght-click connection → Edit Connection → **PostgreSQL** tab → tick **Show all databases** |
| --- | --- |

### How do I list the tables in the current database?

```sql
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema NOT IN ('pg_catalog', 'information_schema');
```

| DBeaver way | database → Schemas → public → Tables (right-click → Refresh if new) |
| --- | --- |

### How do I create a database?

```sql
CREATE DATABASE learn_sql;
```

| Then | Switch the toolbar box to **learn_sql** before practising |
| --- | --- |

### How do I delete a database?

```sql
DROP DATABASE learn_sql;
DROP DATABASE learn_sql WITH (FORCE);  -- if "being accessed by other users"
```

| Rule | Why |
| --- | --- |
| Permanent, no undo | Deletes the database and every table in it |
| Can't drop the one I'm in | Switch to `postgres` first |
| `WITH (FORCE)` | Closes other connections using it |

---

## 4. Tables

### How do I create a table?

```sql
CREATE TABLE students (
    id    SERIAL PRIMARY KEY,
    name  TEXT,
    age   INTEGER,
    city  TEXT
);
```

| Part | Meaning |
| --- | --- |
| Table | Like a spreadsheet: **columns** (fields) and **rows** (records) |
| `SERIAL` | Auto-numbers 1, 2, 3… |
| `PRIMARY KEY` | Unique ID for each row |
| `TEXT` | Text column |
| `INTEGER` | Whole-number column |

---

## 5. Quick Reference

| Command | Does |
| --- | --- |
| `SELECT ...;` | Get something back |
| `... AS name` | Name a result column |
| `CREATE DATABASE x;` | Make a database |
| `DROP DATABASE x;` | Delete a database (permanent) |
| `CREATE TABLE x (...);` | Make a table |
