---
title: "SQL Basics"
created: 2026-12-16
updated: 2026-12-16
status: learning
tags: ["sql", "basics"]
---

# SQL Basics

| Covers | Status |
| --- | --- |
| What SQL is, SQL databases, command types, query shape, SELECT, AS, databases | Learned |

Syntax at a glance

```sql
SELECT columns FROM table WHERE condition ORDER BY column LIMIT n;
```

Say it in English: "Show me … from … only where … sorted by … only the first …."

---

### What is SQL, and what is PostgreSQL?

| Term | Meaning |
| --- | --- |
| SQL | The language for talking to a database |
| PostgreSQL | A database that runs SQL (what I practise on) |
| Same everywhere? | About 90% of SQL works in every database |

### What are the main SQL databases?

| Database | Made by | Known for |
| --- | --- | --- |
| PostgreSQL | Open source | Most features, strict, great for data engineering |
| MySQL | Oracle | Simple, popular for websites |
| MariaDB | MySQL creators | Open copy of MySQL |
| SQL Server | Microsoft | Large companies, Azure |
| Oracle | Oracle | Banks, huge systems |
| SQLite | Open source | Whole database in one file, no server |

### How does "first 5 rows" differ between databases?

| Database | Syntax |
| --- | --- |
| PostgreSQL, MySQL, SQLite | SELECT \* FROM t LIMIT 5; |
| SQL Server | SELECT TOP 5 \* FROM t; |
| Oracle | SELECT \* FROM t FETCH FIRST 5 ROWS ONLY; |

### What are the 5 types of SQL commands?

| Type | Full name | Does | Commands |
| --- | --- | --- | --- |
| DDL | Data Definition Language | Builds structure | CREATE, ALTER, DROP, TRUNCATE |
| DML | Data Manipulation Language | Changes data | INSERT, UPDATE, DELETE |
| DQL | Data Query Language | Reads data | SELECT |
| DCL | Data Control Language | Controls access | GRANT, REVOKE |
| TCL | Transaction Control Language | Saves or undoes changes | COMMIT, ROLLBACK, SAVEPOINT |

Memory hook: DDL builds the house, DML moves furniture, DQL looks around, DCL hands out keys, TCL confirms or cancels.

---

### What is the shape of every query?

| Say in English | SQL word | Order |
| --- | --- | --- |
| Show me … | SELECT | 1 |
| from the … table | FROM | 2 |
| only where … | WHERE | 3 |
| sorted by … | ORDER BY | 4 |
| only the first … rows | LIMIT | 5 |

The order is fixed. Steps: say it in English → swap in the SQL words → add quotes and ;

### What does SELECT do on its own?

```sql
SELECT 'Hello, SQL!';   -- Hello, SQL!
SELECT 5 + 3;           -- 8
```

| Part | Meaning |
| --- | --- |
| SELECT | Give something back |
| 'text' | Text always goes in single quotes |
| ; | Ends the command |

### How do I name a result column?

```sql
SELECT 'Hello, SQL!' AS greeting;
```

| Point | Details |
| --- | --- |
| Without AS | Column header shows ?column? |
| AS name | Gives the column a name (an alias) |

### Do keywords have to be in CAPS?

| Point | Details |
| --- | --- |
| Keywords | Not case-sensitive: SELECT = select |
| Style | Keywords in CAPS, my own names in lowercase |
| PostgreSQL names | Turned into lowercase, so use names like dish_name |

---

### How do I create, list and delete databases?

```sql
CREATE DATABASE learn_sql;
SELECT datname FROM pg_database;           -- list databases
SELECT current_database();                 -- which one am I in?
DROP DATABASE learn_sql;                   -- delete (permanent)
DROP DATABASE learn_sql WITH (FORCE);      -- if others are connected
```

| Rule | Why |
| --- | --- |
| DROP has no undo | Deletes the database and every table in it |
| Can't drop the one I'm in | Switch to another database first |
| Never drop postgres, template0, template1 | PostgreSQL needs them |

### How do I list the tables in a database?

```sql
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_schema NOT IN ('pg_catalog', 'information_schema');
```

### Why do some functions fail on other databases?

| Example | Details |
| --- | --- |
| current_database() | PostgreSQL only, fails on SQLite |
| SQLite instead | PRAGMA database_list; |
| SQLite table list | SELECT name FROM sqlite_master WHERE type = 'table'; |
