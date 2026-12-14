---
title: "basics"
created: 2026-12-15
updated: 2026-12-15
status: learning
tags: ["basics", "data", "dataengieering"]
---

# Data Engineering & Databricks – Basics (Lessons 1–2)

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
| ETL | Extract → Transform → Load | Pull orders → clean → save |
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

## 3. Lesson 2 – Processing, Formats, Layers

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

> CSV = notebook · Parquet = organised file cabinet · Delta = cabinet + logbook of every change

### Medallion Architecture

| Layer | Contents | Example |
| --- | --- | --- |
| 🥉 Bronze | Raw, as received | Order JSON from MongoDB, with duplicates |
| 🥈 Silver | Cleaned & joined | Deduped, dates fixed, joined with restaurant names |
| 🥇 Gold | Business-ready summaries | Daily sales per restaurant per city |

ronze ≈ lake side · Gold ≈ warehouse side · all in one place = **Lakehouse**

---

## 4. What is Spark?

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

## 5. Role of Databricks

**Databricks = the workshop where data engineers build and run pipelines that turn messy raw data into clean tables.**

| Need | Databricks provides |
| --- | --- |
| Process huge data | Spark, ready to use (no server setup) |
| Reliable storage | Delta Lake on top of the data lake |
| Lake + warehouse in one | Lakehouse |
| Write logic | Notebooks (PySpark / SQL) |
| Run on schedule | Jobs / Lakeflow |

> > Spark = engine · Databricks = car built around it\
> Data engineering = the job · Databricks = one tool for it (like Express for backend)> \
> Alternatives: Snowflake, AWS Glue, Azure Data Factory, Airflow
