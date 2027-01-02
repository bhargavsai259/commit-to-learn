---
title: "UNION, UNION ALL, INTERSECT, EXCEPT"
created: 2027-01-02
updated: 2027-01-02
status: learning
tags: ["sql", "set-operations"]
---

# UNION, UNION ALL, INTERSECT, EXCEPT

| Covers | Status |
| --- | --- |
| UNION, UNION ALL, INTERSECT, EXCEPT | Learned |
| LeetCode 1907, 602, 1341 | To do |

Syntax at a glance

```sql
SELECT column FROM table1
UNION            -- or UNION ALL / INTERSECT / EXCEPT
SELECT column FROM table2;
```

---

### What's the difference between JOIN and UNION?

|  | JOIN | UNION |
| --- | --- | --- |
| Puts results | Side by side | Stacked on top |
| Adds more | Columns | Rows |

```sql
SELECT name FROM habits
UNION
SELECT name FROM customers;     -- one list of habit and customer names
```

### What are the rules for UNION?

| Rule | Example |
| --- | --- |
| Same number of columns in both SELECTs | 1 and 1 works, 1 and 2 fails |
| Matching types | text with text works, text with date fails |

### What's the difference between UNION and UNION ALL?

```sql
SELECT habit_id FROM habit_logs WHERE done_on = '2026-12-21'    -- 3, 5
UNION
SELECT habit_id FROM habit_logs WHERE done_on = '2026-12-22';   -- 3, 5, 2
```

| Write | Duplicates | Result |
| --- | --- | --- |
| UNION | Removed | 3, 5, 2 |
| UNION ALL | Kept | 3, 5, 3, 5, 2 |

| Use | When |
| --- | --- |
| UNION ALL | Want everything; faster (no duplicate check); data engineers use it most |
| UNION | Want each value once |

### What do INTERSECT and EXCEPT do?

| Word | Keeps | Picture |
| --- | --- | --- |
| UNION | In either list | A ∪ B |
| INTERSECT | In both lists | A ∩ B |
| EXCEPT | In the first, not the second | A − B |

| Query (21 Dec: 3, 5 / 22 Dec: 3, 5, 2) | Result | Means |
| --- | --- | --- |
| 21st INTERSECT 22nd | 3, 5 | Done on both days |
| 22nd EXCEPT 21st | 2 | Done on the 22nd but not the 21st |

```sql
SELECT habit_id FROM habit_logs WHERE done_on = '2026-12-22'
EXCEPT
SELECT habit_id FROM habit_logs WHERE done_on = '2026-12-21';   -- 2 (Read 30 min)
```

> [!NOTE]
> For EXCEPT, order matters: A − B is not B − A.

### Which LeetCode problems practise this?

| \# | Problem | Uses | Status |
| --- | --- | --- | --- |
| 1907 | Count Salary Categories | 3 SELECTs stacked with UNION ALL | To do |
| 602 | Friend Requests II: Who Has the Most Friends | UNION ALL both id columns, then GROUP BY | To do |
| 1341 | Movie Rating | UNION ALL two top-1 queries | To do |
