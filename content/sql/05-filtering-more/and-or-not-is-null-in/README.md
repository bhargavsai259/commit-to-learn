---
title: "AND, OR, NOT, IS NULL, IN"
created: 2026-12-17
updated: 2026-12-22
status: learning
tags: ["sql", "filtering"]
---

# AND, OR, NOT, IS NULL, IN, BETWEEN, LIKE

| Covers | Status |
| --- | --- |
| AND, OR, NOT, IS NULL, IS NOT NULL | Learned |
| IN, NOT IN, BETWEEN, NOT BETWEEN | Learned |
| LIKE, ILIKE, % and \_ | Learned |

Syntax at a glance

```sql
WHERE condition1 AND condition2
WHERE condition1 OR condition2
WHERE NOT condition
WHERE column IS NULL / IS NOT NULL
WHERE column IN (value1, value2)
WHERE column BETWEEN low AND high
WHERE column LIKE 'pattern'
```

---

### What does AND do?

```sql
SELECT name, rating
FROM restaurants
WHERE rating > 4 AND is_open = TRUE;
```

| Point | Details |
| --- | --- |
| AND | "and also" |
| Row shown when | Both conditions are true |

### What does OR do?

```sql
SELECT name
FROM restaurants
WHERE city = 'Pune' OR city = 'Bengaluru';
```

| Point | Details |
| --- | --- |
| OR | "or" |
| Row shown when | At least one condition is true |

### What's the difference between AND and OR?

| Word | Row is shown when… |
| --- | --- |
| AND | Both rules are true |
| OR | Either rule is true, or both |

---

### What does NOT do?

```sql
SELECT name FROM restaurants WHERE NOT city = 'hyderabad';
```

| You write | Same as |
| --- | --- |
| WHERE NOT city = 'Pune' | WHERE city &lt;&gt; 'Pune' |
| WHERE NOT is_open = TRUE | WHERE is_open = FALSE |

| Situation | Use |
| --- | --- |
| Simple "not equal" | &lt;&gt; (shorter, more common) |
| With IN, BETWEEN, LIKE | NOT (no sign exists for those) |

> [!WARNING]
> My mistake: typed form instead of from.

---

### How do I find empty values?

```sql
SELECT * FROM habits WHERE is_active IS NULL;       -- Journal, No sugar
SELECT * FROM habits WHERE is_active IS NOT NULL;   -- 6 habits
```

| Write | Keeps rows where |
| --- | --- |
| IS NULL | The column is empty |
| IS NOT NULL | The column has a value |

> [!WARNING]
> Never use = with NULL. WHERE rating = NULL always returns no rows. Use IS NULL.

### Is 0 the same as NULL?

| Value | Found by IS NULL? | Why |
| --- | --- | --- |
| NULL | Yes | No value at all |
| 0 | No | A real number |
| '' (empty text) | No | Real text with nothing in it |
| FALSE | No | A real answer: "no" |

Think of a form: 0 means I wrote zero, NULL means I left the box blank.

### What's the difference between = FALSE, IS FALSE and IS NOT TRUE?

My test on habits.is_active: TRUE for 5 habits, FALSE for Gym, NULL for Journal and No sugar.

```sql
SELECT name FROM habits WHERE is_active = FALSE;      -- Gym
SELECT name FROM habits WHERE is_active IS FALSE;     -- Gym
SELECT name FROM habits WHERE is_active IS NOT TRUE;  -- Gym, Journal, No sugar
```

| Query | Gym (FALSE) | Journal, No sugar (NULL) |
| --- | --- | --- |
| = FALSE | Yes | No |
| IS FALSE | Yes | No |
| IS NOT TRUE | Yes | Yes |

> [!TIP]
> IS NOT TRUE is the only one that also catches empty (NULL) values, because NULL is not TRUE.

---

### What does IN do?

```sql
SELECT columns
FROM table_name
WHERE column_name IN (value1, value2, value3);
```

| Long way | With IN |
| --- | --- |
| WHERE id = 2 OR id = 4 OR id = 6 | WHERE id IN (2, 4, 6) |

```sql
SELECT * FROM habits WHERE id IN (2, 4, 6);                   -- Read 30 min, Meditate, Gym
SELECT * FROM habits WHERE name NOT IN ('Gym', 'Journal');    -- every other habit
```

| Write | Means |
| --- | --- |
| IN (…) | Is one of the list |
| NOT IN (…) | Is not one of the list |
| Quotes | Numbers without, text in 'quotes' |

---

### What does BETWEEN do?

```sql
SELECT columns
FROM table_name
WHERE column_name BETWEEN low_value AND high_value;
```

| Point | Details |
| --- | --- |
| BETWEEN low AND high | From low to high |
| Both ends | Included |
| NOT BETWEEN | Outside the range |

| Long way | With BETWEEN |
| --- | --- |
| WHERE goal_per_week &gt;= 4 AND goal_per_week &lt;= 6 | WHERE goal_per_week BETWEEN 4 AND 6 |

### Does BETWEEN work on dates?

```sql
SELECT * FROM habits
WHERE goal_per_week BETWEEN 4 AND 6;

SELECT * FROM tasks
WHERE due_date BETWEEN '2027-12-01' AND '2027-12-31'
  AND is_done IS FALSE;          -- December tasks not done yet
```

| Type | Example |
| --- | --- |
| Numbers | BETWEEN 4 AND 6 |
| Dates | BETWEEN '2027-12-01' AND '2027-12-31' |

---

### What does LIKE do?

```sql
SELECT columns
FROM table_name
WHERE column_name LIKE 'pattern';
```

| Part | Meaning |
| --- | --- |
| LIKE | Matches this pattern |
| 'pattern' | Text to look for, always in quotes |
| % | Any text here, or nothing at all |

Memory trick: % means "anything here".

### Where does % go for starts, ends and contains?

| Pattern | Means | My result |
| --- | --- | --- |
| 'R%' | Starts with R | Read 30 min |
| '%min' | Ends with min | Read 30 min |
| '%water%' | Contains water | Drink 3L water |

```sql
SELECT name FROM habits WHERE name LIKE 'R%';
SELECT name FROM habits WHERE name LIKE '%min';
SELECT name FROM habits WHERE name LIKE '%water%';
```

> [!WARNING]
> My mistake: wrote 'w%' for "contains water". That means starts with w, and returned nothing. Contains needs % on both sides.

### Does LIKE care about capital letters?

| Write | Pattern 'r%' matches |
| --- | --- |
| LIKE 'r%' | running only |
| ILIKE 'r%' | running and Read 30 min |

ILIKE = I for Ignore case. PostgreSQL only.

### What does \_ do?

| Symbol | Means |
| --- | --- |
| % | Any amount of text, even none |
| \_ | Exactly one character |

| Pattern | Matches | Doesn't match |
| --- | --- | --- |
| 'Gy\_' | Gym | Gyms |
| '\__\_' | Any 3-character name, like Gym | Journal |

```sql
SELECT name FROM habits WHERE name LIKE '___';   -- Gym
```

> [!WARNING]
> My mistake: forgot the SELECT line. Every query starts with SELECT.

| Write | Means |
| --- | --- |
| NOT LIKE | Does not match the pattern |

---

### What did LeetCode 584 (Find Customer Referee) teach me?

Task: names of customers not referred by customer 2, including customers with no referee.

| referee_id | Referred by 2? | In the result? |
| --- | --- | --- |
| 2 | Yes | No |
| 1 or 3 | No | Yes |
| NULL | No | Yes |

```sql
SELECT name
FROM customer
WHERE referee_id <> 2 OR referee_id IS NULL;
```

> [!WARNING]
> My mistakes: wrote IS NOT NULL (picks people who have a referee, the opposite), wrote "is referee_id NOT 2" in English order (not valid SQL), and forgot that &lt;&gt; skips NULL rows.

### What 3-step habit stops these mistakes?

| Step | Ask yourself |
| --- | --- |
| 1 | What kinds of values can this column have? Include NULL. |
| 2 | Which kinds belong in the result? Make a quick Yes/No table. |
| 3 | Write each condition as column, sign, value, then join with AND or OR |

| English | SQL |
| --- | --- |
| is not 2 | &lt;&gt; 2 |
| is empty | IS NULL |
| IS is only used with | NULL, TRUE, FALSE |

Same pattern on my habits:

```sql
SELECT name FROM habits h
WHERE h.goal_per_week <> 5 OR h.goal_per_week IS NULL;   -- 6 habits
```

habits h gives the table a short nickname (alias), so h.goal_per_week means goal_per_week from habits.

### What did LeetCode 1527 (Patients With a Condition) teach me?

Task: patients with a condition code that starts with DIAB1. Codes are separated by spaces.

| conditions | Code starts with DIAB1? | '%DIAB1%' says |
| --- | --- | --- |
| DIAB100 MYOP | Yes | Yes |
| ACNE DIAB100 | Yes | Yes |
| SADIAB100 | No, DIAB1 is inside a word | Yes, wrong |

```sql
SELECT patient_id, patient_name, conditions
FROM Patients
WHERE conditions LIKE 'DIAB1%'       -- at the start
   OR conditions LIKE '% DIAB1%';    -- right after a space
```

> [!WARNING]
> My mistake: '%DIAB1%' means anywhere, even inside another word. When a word must start with something, check the start and after-a-space cases.
