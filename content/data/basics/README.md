---
title: "basics"
created: 2026-12-15
updated: 2026-12-15
status: learning
tags: ["basics", "data", "dataengieering"]
---

# Data Engineering & Databricks – Basics (Lessons 1–3)

> Category: Data Engineering

---

## 1. The Big Picture (Food Delivery App Story)My MERN app saves orders in MongoDB. Business asks:

\
*"Which restaurants sold the most biryani in Hyderabad last month, and when?"* The app database can't answer this well → data engineering solves it.

```
Sources (MongoDB, payments, GPS)
   → Pipeline (ETL)
   → Data Lake (raw)
   → Cleaned data
   → Warehouse tables
   → Dashboard
```

**Data Engineer** = builds and maintains this flow so data is correct, on time, and easy to query.

---

## 2. Lesson 1 – Core Terms

| Term | Meaning | Food app example |
| --- | --- | --- |
| Data source | Anywhere data comes from | MongoDB, payment logs, GPS |
| OLTP database | B the app uses to *run* | My MongoDB |
| Data pipeline | Automatically moves data from sources to analysis storage | Nightly copy of orders |
| ETL | Extract → Transform → Load (see section 3) | Pull orders → clean → save |
| Data lake | Cheap storage for ALL raw data (messy) | ADLS (Azure), S3 (AWS) |
| Data warehouse | Clean, organised tables for fast reports | Sales tables for business team |

### Why not run reports on MongoDB directly?

- Heavy reports **slow down the live app** (dinner rush!)
- MongoDB is fast for "get order #123", slow for "sum all orders by restaurant by hour"
- Data is messy and spread across sources

### Lake vs Warehouse

- **Lake** = storeroom → raw, everything kept, messy
- **Warehouse** = supermarket → clean, organised, ready to use

---

## 3. ETL – Extract, Transform, Load

ETL = the 3 steps every data pipeline follows to turn raw data into useful data.

| Step | What it means | Food app example |
| --- | --- | --- |
| E – Extract** | Pull data out of the sources | Read yesterday's orders from MongoDB, payments from gateway logs |
| T – Transform** | Clean, fix, combine and reshape the data | Remove duplicate orders, fix date formats, convert paise → rupees, join orders with restaurant names, calculate totals |
| L – Load** | Save the result where it will be used | Write the clean table to the warehouse / Gold layer |

```
Extract                  Transform                          Load
MongoDB orders   ─┐      • remove duplicates               ┌─→ daily_sales table
Payment logs     ─┼─→    • fix dates & formats      ─→     │   (used by dashboard)
Restaurant list  ─┘      • join + calculate totals         └─
```

### Common transformations

- **Cleaning** → remove duplicates, fill or drop missing values, fix wrong values
- **Standardising** → same date format, same units, same city spellings ("Hyd" → "Hyderabad")
- **Joining** → combine tables (orders + restaurants)
- **Aggregating** → summarise (total sales per city per day)
- **Filtering** → keep only what's needed (only paid orders)

### ETL vs ELT

|  | ETL | ELT |
| --- | --- | --- |
| Order | tract → Transform → **Load** | Extract → **Load** → Transform |
| Where cleaning happens | Before saving | After saving raw data |
| Raw data kept? | Usually no | **Yes**, always |
| Used in | Older systems | Modern lakehouses (**Databricks**) |

### How ETL/ELT maps to Medallion layers in Databricks

- Extract + Load** → copy raw data into 🥉 **Bronze**
- Transform (clean)** → Bronze → 🥈 **Silver**
- Transform (aggregate)** → Silver → 🥇 **Gold**

So in Databricks we mostly do **ELT**: land raw data first, then transform it step by step.

---

## 4. Lesson 2 – Processing, Formats, Layers

### Batch vs Streaming

|  | Batch | Streaming |
| --- | --- | --- |
| When | Every hour / day | Every few seconds |
| Example | Yesterday's sales report | Live delivery tracking |
| Difficulty | Easier (most DE work) | Harder |

### File Formats

- **CSV / JSON** → easy to read, slow & large for big data
- **Parquet** → stores data *column by column* + compressed → reads only needed columns → fast & small
- **Delta** → Parquet + transaction log → safe updates, undo, time travel (Databricks default)

Memory trick: CSV = notebook · Parquet = organised file cabinet · Delta = cabinet + logbook of every change

### Medallion Architecture

| Layer | Contents | Example |
| --- | --- | --- |
| 🥉 Bronze | Raw, as received | Order JSON from MongoDB, with duplicates |
| 🥈 Silver | Cleaned & joined | Deduped, dates fixed, joined with restaurant names |
| 🥇 Gold | Business-ready summaries | Daily sales per restaurant per city |

ronze ≈ lake side · Gold ≈ warehouse side · all in one place = **Lakehouse**

---

## 5. What is Spark?

Engine that processes data too big for one computer: **split → process in parallel on many machines → combine**.

Analogy: 10 crore exam papers → split into 100 stacks → 100 workers count → add results.

```javascript
// JS (in memory, small data)
orders.filter(o => o.status === "paid").map(o => o.amount)
```

```python
# PySpark (distributed, huge data)
orders.filter(orders.status == "paid").select("amount")
```

| Term | Meaning |
| --- | --- |
| Driver | Manager that plans the work |
| Executors | Workers on different machines |
| Partitions | Chunks the data is split into |
| DataFrame | Distributed table (like Pandas / SQL table) |
| Lazy evaluation | Nothing runs until a result is asked for → Spark plans the fastest way first |

---

## 6. Lesson 3 – Spark & Databricks Working Terms

| Term | One-line meaning | Kitchen analogy |
| --- | --- | --- |
| Cluster | Group of computers working as one | Kitchen team |
| Node | One computer in the cluster | One cook |
| Driver | Plans and assigns the work (1 per cluster) | Head chef |
| Executor | Does the actual processing | Line cooks |
| Partition | One chunk of data | One batch of ingredients |
| Transformation | Describes work, doesn't run | Writing the recipe |
| Action | Triggers the work to run | "Start cooking!" |
| Notebook | Where you write and run code (in cells) | Recipe book you can test in |
| Job | Notebook run automatically on a schedule | Daily kitchen routine |

### How a query runs

```
50 crore orders
   → split into 200 partitions
   → Driver assigns partitions to 4 executors (~50 each)
   → each executor sums sales per city for its partitions
   → Driver combines results → final answer
```

### Transformation vs Action

```python
paid = orders.filter(orders.status == "paid")      # transformation: nothing runs
by_city = paid.groupBy("city").sum("amount")       # transformation: still nothing
by_city.show()                                     # action: NOW Spark runs it all
```

- Transformations: `filter`, `select`, `groupBy`, `join`, `withColumn`
- Actions: `show()`, `count()`, `collect()`, `write`

### Key points

- Start a cluster before running code; stop it when done (you pay for running machines)
- More executors → more partitions processed in parallel → faster
- Notebook can mix Python, SQL and notes
- Real pipelines run as **Jobs** on a schedule (e.g. every night at 2 AM)

---

## 7. Role of Databricks

**Databricks = the workshop where data engineers build and run pipelines that turn messy raw data into clean tables.**

| Need | Databricks provides |
| --- | --- |
| Process huge data | Spark, ready to use (no server setup) |
| Reliable storage | Delta Lake on top of the data lake |
| Lake + warehouse in one | Lakehouse |
| Write logic | Notebooks (PySpark / SQL) |
| Run on schedule | Jobs / Lakeflow |

- Spark = engine · Databricks = car built around it
- Data engineering = the job · Databricks = one tool for it (like Express for backend)
- Alternatives: Snowflake, AWS Glue, Azure Data Factory, Airflow
