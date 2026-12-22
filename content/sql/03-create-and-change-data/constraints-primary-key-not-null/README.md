---
title: "Constraints: PRIMARY KEY, NOT NULL, FOREIGN KEY"
created: 2026-12-17
updated: 2026-12-22
status: learning
tags: ["sql", "constraints"]
---

# Constraints: PRIMARY KEY, NOT NULL, FOREIGN KEY

| Covers | Status |
| --- | --- |
| PRIMARY KEY, NOT NULL, adding them to an existing table | Learned |
| FOREIGN KEY (REFERENCES) | Learned |
| CHECK, DEFAULT | Next |

Syntax at a glance

```sql
CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
ALTER TABLE t ADD PRIMARY KEY (id);
ALTER TABLE t ALTER COLUMN name SET NOT NULL;
CREATE TABLE child (id INTEGER PRIMARY KEY, parent_id INTEGER REFERENCES parent(id));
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

---

### What is a FOREIGN KEY?

A rule that says: this column must match an id that really exists in another table.

Movie ticket picture: your seat number must be a seat that exists in the hall. And a seat can't be removed while someone holds a ticket for it.

```sql
column_name  data_type  REFERENCES other_table(other_column)
```

| Part | Meaning |
| --- | --- |
| REFERENCES | Must match a value in… |
| other_table(other_column) | The table and column it points to, like habits(id) |

Longer way, same rule (goes at the end of CREATE TABLE):

```sql
FOREIGN KEY (habit_id) REFERENCES habits(id)
```

### How did I use a FOREIGN KEY in my app?

habit_logs records each day I did a habit. habit_id points to habits.id.

```sql
CREATE TABLE habit_logs (
    id        INTEGER PRIMARY KEY,
    habit_id  INTEGER REFERENCES habits(id),
    done_on   DATE NOT NULL
);

INSERT INTO habit_logs (id, habit_id, done_on)
VALUES
    (1, 3, '2026-12-20'),   -- Learn SQL
    (2, 3, '2026-12-21'),
    (3, 3, '2026-12-22'),
    (4, 5, '2026-12-21'),   -- Drink 3L water
    (5, 5, '2026-12-22'),
    (6, 2, '2026-12-22');   -- Read 30 min
```

\-- starts a comment: SQL ignores the rest of that line.

### What does a FOREIGN KEY block?

```sql
INSERT INTO habit_logs (id, habit_id, done_on) VALUES (7, 99, '2026-12-22');
-- ERROR: violates foreign key constraint, Key (habit_id)=(99) is not present in table "habits"

DELETE FROM habits WHERE id = 3;
-- ERROR: Key (id)=(3) is still referenced from table "habit_logs"
```

| You try | Result | Why |
| --- | --- | --- |
| Add a log for habit 99 | Blocked | Habit 99 doesn't exist |
| Delete habit 3, which has logs | Blocked | Its logs would point to nothing |
| Add a log for habit 3 | Allowed | Habit 3 exists |
| Delete habit 8, which has no logs | Allowed | Nothing points to it |

### Which table is the parent and which is the child?

| Table | Role | Has |
| --- | --- | --- |
| habits | Parent | The id being pointed to |
| habit_logs | Child | The FOREIGN KEY column (habit_id) |

> [!TIP]
> The FOREIGN KEY lives in the child table. JOINs use this link to show each log with its habit's name.
