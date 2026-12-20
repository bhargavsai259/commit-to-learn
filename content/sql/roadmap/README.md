---
title: "Roadmap"
created: 2026-12-15
updated: 2026-12-20
status: learning
tags: ["roadmap", "sql"]
---

# SQL → Data Engineer Roadmap

| Item | Details |
| --- | --- |
| Started | 2026-12-15 |
| Practice DB | `learn_sql` (PostgreSQL, DBeaver) |
| Practice story | My self-management tool: tasks, habits |
| Pace | 1–2 hours a day |
| Current lesson | 7 – COUNT, SUM, AVG, GROUP BY (data engineer track) |
| Notes | sql › 01 Basics, 02 Data types, 03 Create and change data, 04 Reading data, 05 Filtering more |

---

## ▶️ Resume here

| Item | Details |
| --- | --- |
| Last session | 2026-12-19 |
| Lesson in progress | 7 – COUNT, SUM, AVG, GROUP BY, HAVING |
| Done last time | COUNT(\*), COUNT(column), SUM, AVG, MIN, MAX, GROUP BY with COUNT and SUM |
| Last correct query | SELECT is_active, SUM(goal_per_week) FROM habits GROUP BY is_active; |
| Next step | HAVING: syntax already shown, start with the first HAVING question on habits |
| Open question | Show each is_active value in habits that has more than 1 habit |

---

## 📊 Progress

```
███░░░░░░░░░░░░░░░░░  16%   (5 of 32 lessons done)
```

```mermaid
pie showData
    title Overall progress
    "Done" : 5
    "Left" : 27
```

| Phase | Done | Total | % |
| --- | --- | --- | --- |
| 1 – SQL Basics | 5 | 6 | 83% |
| 2 – Core SQL | 0 | 6 | 0% |
| 3 – Advanced SQL | 0 | 6 | 0% |
| 4 – SQL for Data Engineering | 0 | 7 | 0% |
| 5 – Beyond SQL | 0 | 7 | 0% |
| Overall | 5 | 32 | 16% |

Last updated: 2026-12-19 · In progress: Lesson 7 (aggregates and GROUP BY done, HAVING next)

---

## Roadmap Flowchart

```mermaid
flowchart TD
    START(["🚀 Start: knows no SQL"]) --> L1

    subgraph P1["Phase 1 – SQL Basics (~2 weeks)"]
        L1["1. Setup & first queries"] --> L2["2. Tables & data types"]
        L2 --> L3["3. INSERT, UPDATE, DELETE"]
        L3 --> L4["4. SELECT, WHERE, ORDER BY, LIMIT"]
        L4 --> L5["5. AND/OR, IN, BETWEEN, LIKE, NULL"]
        L5 --> L6["6. Text, number & date functions"]
    end

    L6 --> L7

    subgraph P2["Phase 2 – Core SQL (~3 weeks)"]
        L7["7. GROUP BY & aggregates"] --> L8["8. Primary & foreign keys"]
        L8 --> L9["9. JOINs"]
        L9 --> L10["10. Subqueries"]
        L10 --> L11["11. CASE WHEN"]
        L11 --> L12["12. UNION, INTERSECT, EXCEPT"]
    end

    L12 --> L13

    subgraph P3["Phase 3 – Advanced SQL (~3 weeks)"]
        L13["13. CTEs (WITH)"] --> L14["14. Window functions"]
        L14 --> L15["15. Removing duplicates"]
        L15 --> L16["16. Views"]
        L16 --> L17["17. Indexes & EXPLAIN"]
        L17 --> L18["18. Transactions"]
    end

    L18 --> L19

    subgraph P4["Phase 4 – SQL for Data Engineering (~3 weeks)"]
        L19["19. OLTP vs OLAP"] --> L20["20. Star schema"]
        L20 --> L21["21. Upsert / MERGE"]
        L21 --> L22["22. Incremental loads"]
        L22 --> L23["23. SCD type 1 & 2"]
        L23 --> L24["24. Data quality checks"]
        L24 --> L25["25. Mini project: Bronze → Silver → Gold"]
    end

    L25 --> S26

    subgraph P5["Phase 5 – Beyond SQL (~2–3 months)"]
        S26["26. Python & pandas"] --> S27["27. Spark / PySpark"]
        S27 --> S28["28. Databricks"]
        S28 --> S29["29. Cloud: Azure or AWS"]
        S29 --> S30["30. Orchestration"]
        S30 --> S31["31. Git & dbt"]
        S31 --> S32["32. Portfolio project"]
    end

    S32 --> GOAL(["🎯 Job-ready Data Engineer"])

    classDef done fill:#16a34a,stroke:#15803d,color:#ffffff
    classDef current fill:#f59e0b,stroke:#d97706,color:#111111
    classDef todo fill:#334155,stroke:#475569,color:#e2e8f0
    classDef ends fill:#7c3aed,stroke:#6d28d9,color:#ffffff

    class L1,L2,L3,L4,L5 done
    class L7 current
    class L6,L8,L9,L10,L11,L12,L13,L14,L15,L16,L17,L18,L19,L20,L21,L22,L23,L24,L25,S26,S27,S28,S29,S30,S31,S32 todo
    class START,GOAL ends
```

| Colour | Meaning |
| --- | --- |
| 🟩 Green | Done |
| 🟧 Orange | Current lesson |
| ⬛ Grey | Not started |

> [!TIP]
> To update the flowchart after a lesson, move that lesson's ID (e.g. `L2`) from `class ... current` to `class ... done`, and the next one (e.g. `L3`) from `todo` to `current`.

---

## ✅ Checklist (tick when done)

Phase 1 – SQL Basics (\~2 weeks)

- [x] 1\. Setup & first queries
- [x] 2\. Tables & data types
- [x] 3\. INSERT, UPDATE, DELETE
- [x] 4\. SELECT, WHERE, ORDER BY, LIMIT
- [x] 5\. AND/OR, IN, BETWEEN, LIKE, IS NULL
- [ ] 6\. Text, number & date functions

Phase 2 – Core SQL (\~3 weeks)

- [ ] 7\. COUNT, SUM, AVG, GROUP BY, HAVING 🔄 in progress: COUNT, SUM, AVG, MIN, MAX, GROUP BY done, HAVING next
- [ ] 8\. Primary & foreign keys ⏳ partly done: PRIMARY KEY, NOT NULL learned, FOREIGN KEY later
- [ ] 9\. JOINs (inner, left, right, full, self)
- [ ] 10\. Subqueries
- [ ] 11\. CASE WHEN
- [ ] 12\. UNION, INTERSECT, EXCEPT

Phase 3 – Advanced SQL (\~3 weeks)

- [ ] 13\. CTEs (WITH)
- [ ] 14\. Window functions
- [ ] 15\. Removing duplicates
- [ ] 16\. Views & materialized views
- [ ] 17\. Indexes & EXPLAIN
- [ ] 18\. Transactions

Phase 4 – SQL for Data Engineering (\~3 weeks)

- [ ] 19\. OLTP vs OLAP, normalization
- [ ] 20\. Star schema: facts & dimensions
- [ ] 21\. Upsert (MERGE / ON CONFLICT)
- [ ] 22\. Incremental loads
- [ ] 23\. Slowly changing dimensions (SCD 1 & 2)
- [ ] 24\. Data quality checks
- [ ] 25\. Mini project: Bronze → Silver → Gold

Phase 5 – Beyond SQL (\~2–3 months)

- [ ] 26\. Python & pandas
- [ ] 27\. Spark / PySpark
- [ ] 28\. Databricks (Delta, notebooks, jobs)
- [ ] 29\. Cloud (Azure or AWS)
- [ ] 30\. Orchestration (Airflow / Jobs)
- [ ] 31\. Git & dbt
- [ ] 32\. Portfolio project

---

## Every lesson

| Step | What to do | Why |
| --- | --- | --- |
| 1 | Learn the idea | Understand before typing |
| 2 | Type & run queries in `learn_sql` | Typing builds memory |
| 3 | Do 2–3 practice tasks | Prove I can do it alone |
| 4 | Add notes to the matching topic section in sql | Revise later with R |
| 5 | Tick the lesson's checkbox here | Always know where I am |
| 6 | Mark revised when due | 1, 3, 7, 21, 60 days |
