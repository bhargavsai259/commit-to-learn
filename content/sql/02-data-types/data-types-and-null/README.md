---
title: "Data Types and NULL"
created: 2026-12-16
updated: 2026-12-16
status: learning
tags: ["sql", "data-types"]
---

# Data Types & NULL

| Covers | Status |
| --- | --- |
| INTEGER, NUMERIC(p,s), TEXT, VARCHAR, BOOLEAN, DATE, TIMESTAMP, NULL, quotes | Learned |

Syntax at a glance

```sql
column_name DATA_TYPE   →   rating NUMERIC(2,1), name TEXT, is_open BOOLEAN, opened_on DATE
```

Quotes: numbers and TRUE/FALSE → no quotes. Text and dates → 'quotes'.

---

### What are the main data types?

| Group | Type | Holds | Example |
| --- | --- | --- | --- |
| Numbers | INTEGER (INT) | Whole numbers | 250 |
| Numbers | NUMERIC(p,s) | Exact decimals | 249.50 |
| Text | TEXT | Text of any length | 'Paneer Tikka' |
| Text | VARCHAR(n) | Text up to n characters | '9876543210' |
| Yes / No | BOOLEAN | TRUE or FALSE | TRUE |
| Date / time | DATE | A day | '2026-12-16' |
| Date / time | TIMESTAMP | A day and a time | '2026-12-16 19:30:00' |

### How do I choose a data type?

| Ask yourself | Pick |
| --- | --- |
| Whole number? | INTEGER |
| Money or decimal? | NUMERIC(p,s) |
| Words? | TEXT |
| Words with a length limit? | VARCHAR(n) |
| Yes or no? | BOOLEAN |
| Just a day? | DATE |
| Day and time? | TIMESTAMP |

---

### What do p and s mean in NUMERIC(p,s)?

| Letter | Means |
| --- | --- |
| p | Total digits, both sides of the decimal point |
| s | Digits after the decimal point |
| p − s | Most digits allowed before the decimal point |

```
NUMERIC(6,2)  →  9 9 9 9 . 9 9
                 4 before  2 after  = 6 total
```

### Which NUMERIC size fits which value?

| Type | Before | After | Biggest | Good for |
| --- | --- | --- | --- | --- |
| NUMERIC(2,1) | 1 | 1 | 9.9 | Rating 4.5 |
| NUMERIC(3,1) | 2 | 1 | 99.9 | Temperature 36.6 |
| NUMERIC(5,2) | 3 | 2 | 999.99 | Dish price 249.50 |
| NUMERIC(8,2) | 6 | 2 | 999999.99 | Order total |

### What happens if a number doesn't fit?

| Case in NUMERIC(5,2) | Result |
| --- | --- |
| 23 or 309 (fewer digits) | Fits, stored as 23.00 or 309.00 |
| 1000 (too many before the point) | Error |
| 23.456 (too many after the point) | Rounded to 23.46, no error |

> [!NOTE]
> The size is a maximum, not an exact count. Never use FLOAT for money.

---

### How do I write a date?

| Part | Means | Digits |
| --- | --- | --- |
| YYYY | Year | 4 |
| MM | Month | 2 |
| DD | Day | 2 |

| Right | Wrong | Why |
| --- | --- | --- |
| '2024-01-10' | '10-01-2024' | Year comes first |
| '2024-01-05' | '2024-1-5' | Always 2 digits |
| '2024-01-10' | '2024/01/10' | Use dashes |

Memory hook: big to small → year, month, day.

### Which values need quotes?

| Value | Quotes? | Example |
| --- | --- | --- |
| Numbers | No | 250 |
| TRUE / FALSE | No | TRUE |
| Text | Yes | 'Dosa' |
| Dates and times | Yes | '2024-01-10' |

---

### What is NULL?

| Value | Means |
| --- | --- |
| 0 | A real number, zero |
| NULL | No value at all, empty or unknown |

A column left out of INSERT becomes NULL.
