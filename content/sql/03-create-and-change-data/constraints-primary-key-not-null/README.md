---
title: "Constraints: PRIMARY KEY, NOT NULL"
created: 2026-12-17
updated: 2026-12-17
status: learning
tags: ["sql", "constraints"]
---

# Constraints: PRIMARY KEY, NOT NULL

| Covers | Status |
| --- | --- |
| PRIMARY KEY, NOT NULL, adding them to an existing table | Learned |
| CHECK, DEFAULT | Next |

Syntax at a glance

```sql
CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
ALTER TABLE t ADD PRIMARY KEY (id);
ALTER TABLE t ALTER COLUMN name SET NOT NULL;
```

---

### What is a constraint, and why do I need one?

| Point | Details |
| --- | --- |
| Constraint | A rule the table enforces on its data |
| Without rules | My tasks table accepted duplicate ids (2 and 3 twice) and priority 6 or 7 |
| Why it matters | An API asking for task 2 wouldn't know which row to return |

| Constraint | Blocks |
| --- | --- |
| PRIMARY KEY | Duplicate or empty ids |
| NOT NULL | Empty values |
| CHECK | Values that fail a test, like priority 6 |
| DEFAULT | Fills a value if I skip it |

---

### What does PRIMARY KEY do?

```sql
CREATE TABLE table_name (
    column_name  data_type  PRIMARY KEY,
    column_name  data_type
);
```

| You try to insert | Result |
| --- | --- |
| A new id | Allowed |
| An id that already exists | Error: duplicate key |
| No id (NULL) | Error |

| Rule | Why |
| --- | --- |
| One PRIMARY KEY per table | A row has one ID |
| Usually the id column | APIs use it, like /tasks/2 |

### What does NOT NULL do?

```sql
CREATE TABLE table_name (
    column_name  data_type  NOT NULL
);
```

| You try | Result |
| --- | --- |
| Insert with a value | Allowed |
| Insert without a value | Error: violates not-null constraint |

### What's the difference between PRIMARY KEY and NOT NULL?

| Rule | Blocks empty? | Blocks duplicates? |
| --- | --- | --- |
| NOT NULL | Yes | No |
| PRIMARY KEY | Yes | Yes |

PRIMARY KEY already includes NOT NULL, so never write both.

```sql
CREATE TABLE habits (
    id             INTEGER PRIMARY KEY,
    name           TEXT NOT NULL,
    goal_per_week  INTEGER,
    is_active      BOOLEAN
);
```

> [!WARNING]
> My mistake: wrote id INTEGER NOT NULL. That still allows duplicate ids. Use PRIMARY KEY.

---

### How do I add a rule to a table that already exists?

```sql
ALTER TABLE tasks ADD PRIMARY KEY (id);
ALTER TABLE tasks ALTER COLUMN title SET NOT NULL;
```

| Part | Meaning |
| --- | --- |
| ALTER TABLE t | Change the structure of this table |
| ADD PRIMARY KEY (col) | Make this column the unique ID |
| ALTER COLUMN col SET NOT NULL | This column can't be empty |

| Your data | Result |
| --- | --- |
| Already follows the rule | Works |
| Breaks the rule (duplicates or NULLs) | Error, so fix the data first |

### How do I test that a rule works?

```sql
INSERT INTO tasks (id, title, priority, is_done, due_date)
VALUES (2, 'test', 1, FALSE, '2027-01-05');
-- Error: duplicate key, so the PRIMARY KEY is protecting the table
```
