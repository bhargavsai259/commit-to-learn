## Problem

For each department, list employees whose salary is in the top 3 distinct salaries.

## Query

```sql
SELECT department, employee, salary
FROM (
  SELECT d.name AS department,
         e.name AS employee,
         e.salary,
         DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC) AS rnk
  FROM employee e
  JOIN department d ON d.id = e.department_id
) ranked
WHERE rnk <= 3;
```

## RANK vs DENSE_RANK vs ROW_NUMBER

| Salary | ROW_NUMBER | RANK | DENSE_RANK |
|-------:|-----------:|-----:|-----------:|
| 900    | 1          | 1    | 1          |
| 900    | 2          | 1    | 1          |
| 800    | 3          | 3    | 2          |

**Hint I needed:** you cannot use a window function in `WHERE` directly; wrap it in a subquery or CTE.
