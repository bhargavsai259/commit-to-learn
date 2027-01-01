---
title: "CASE WHEN"
created: 2027-01-01
updated: 2027-01-01
status: learning
tags: ["sql", "case-when"]
---

# CASE WHEN

| Covers | Status |
| --- | --- |
| CASE WHEN idea, syntax, AS, multiple WHEN, NULL handling | Learned |
| LeetCode 1873, 610, 627 | Solved |
| CASE inside aggregates: SUM(CASE …), AVG(CASE …), with GROUP BY | Learned |

Syntax at a glance

```sql
CASE
    WHEN condition1 THEN value1
    WHEN condition2 THEN value2
    ELSE other_value
END AS column_name
```

CASE WHEN is if / else inside SQL. It makes a new label (value) for each row based on a rule. JavaScript: goal &gt;= 5 ? 'Hard' : 'Easy'

---

### What does each word mean?

| Word | Means |
| --- | --- |
| CASE | Start the if/else |
| WHEN condition | If this is true… |
| THEN value | …give this value |
| ELSE other_value | Otherwise give this |
| END | Finish the if/else |

### How do I use it in a query?

```sql
SELECT name,
       goal_per_week,
       CASE
           WHEN goal_per_week >= 5 THEN 'Hard'
           ELSE 'Easy'
       END AS level
FROM habits;
```

| name | goal_per_week | level |
| --- | --- | --- |
| Learn SQL | 6 | Hard |
| Gym | 4 | Easy |
| Meditate | NULL | Easy (NULL &gt;= 5 isn't true, so it falls to ELSE) |

### Why isn't AS part of the CASE syntax?

| Part | Belongs to | Required? |
| --- | --- | --- |
| CASE … END | CASE | Yes |
| AS level | SELECT, names the column | No, but without it the header shows "case" |

Always add AS after a CASE so the column has a readable name.

### How do multiple WHENs work?

Checked top to bottom. The first true one wins.

```sql
SELECT name,
       goal_per_week,
       CASE
           WHEN goal_per_week IS NULL THEN 'No goal'
           WHEN goal_per_week >= 6     THEN 'Hard'
           WHEN goal_per_week >= 4     THEN 'Medium'
           ELSE 'Easy'
       END AS level
FROM habits;
```

| name | goal_per_week | Checks | level |
| --- | --- | --- | --- |
| Meditate | NULL | 1st true | No goal |
| Drink 3L water | 7 | 2nd true | Hard |
| Read 30 min | 5 | 3rd true | Medium |
| running | 3 | none | Easy |

> [!WARNING]
> Order matters: if &gt;= 4 came before &gt;= 6, then 7 would match &gt;= 4 first and become Medium. Put NULL checks first so NULLs don't fall into ELSE.

---

### Which LeetCode CASE WHEN problems have I solved?

| \# | Problem | CASE used for | Status |
| --- | --- | --- | --- |
| 1873 | Calculate Special Bonus | Bonus if odd id and name not starting with M | Solved |
| 610 | Triangle Judgement | Yes / No label | Solved |
| 627 | Swap Salary | UPDATE … SET sex = CASE … (swap m and f) | Solved |
| 1393 | Capital Gain/Loss | SUM(CASE …) + GROUP BY | To do |
| 1211 | Queries Quality and Percentage | CASE inside AVG, ROUND | To do |
| 1934 | Confirmation Rate | LEFT JOIN + AVG(CASE …) + ROUND | To do |
| 1193 | Monthly Transactions I | SUM(CASE …), TO_CHAR(date, 'YYYY-MM') | To do |

### What is CASE inside an aggregate?

CASE gives 1 or 0 per row, so an aggregate can add or average them.

```sql
SELECT name, CASE WHEN goal_per_week >= 5 THEN 1 ELSE 0 END AS is_hard
FROM habits;            -- 1 for hard habits, 0 for the rest

SELECT SUM(CASE WHEN goal_per_week >= 5 THEN 1 ELSE 0 END) AS hard_habits
FROM habits;            -- 4
```

### Why count with SUM(CASE …) instead of WHERE?

| Way | Answer |
| --- | --- |
| SELECT COUNT(\*) FROM habits WHERE goal_per_week &gt;= 5; | 4 |
| SELECT SUM(CASE WHEN goal_per_week &gt;= 5 THEN 1 ELSE 0 END) FROM habits; | 4 |

Same answer. The reason to use SUM(CASE): several counts side by side in one query.

```sql
SELECT
    SUM(CASE WHEN goal_per_week >= 5 THEN 1 ELSE 0 END) AS hard,   -- 4
    SUM(CASE WHEN goal_per_week < 5  THEN 1 ELSE 0 END) AS easy    -- 2
FROM habits;
```

### How does SUM(CASE …) work with GROUP BY?

```sql
SELECT habit_id,
       COUNT(*) AS total_logs,
       SUM(CASE WHEN done_on = '2026-12-22' THEN 1 ELSE 0 END) AS on_22nd
FROM habit_logs
GROUP BY habit_id;      -- 3: 3 and 1, 5: 2 and 1, 2: 1 and 1
```

### How does AVG(CASE …) give a percentage?

| Values | AVG | Means |
| --- | --- | --- |
| 1, 1, 0, 0 | 0.5 | 50% |
| 1, 1, 1, 0 | 0.75 | 75% |

```sql
SELECT ROUND(AVG(CASE WHEN goal_per_week >= 5 THEN 1 ELSE 0 END), 2) AS hard_share
FROM habits;            -- 0.50 (4 of 8)
```

| Pattern | Does | LeetCode |
| --- | --- | --- |
| SUM(CASE WHEN … THEN 1 ELSE 0 END) | Count rows matching a rule | 1393, 1193 |
| AVG(CASE WHEN … THEN 1 ELSE 0 END) | Share (percentage) matching | 1934, 1211 |
