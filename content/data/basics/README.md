---
title: "basics"
created: 2026-12-15
updated: 2026-12-15
status: learning
tags: ["basics", "data", "dataengieering"]
---

# Data Engineering & Databricks – Basics (Lessons 1–3)

| Category | Data Engineering |
| --- | --- |

---

## 1. The Big Picture (Food Delivery App Story)

| Item | Details |
| --- | --- |
| Situation | My MERN app saves orders in MongoDB |
| Business question | "Which restaurants sold the most biryani in Hyderabad last month, and when?" |
| Problem | The app database can't answer this well |
| Solution | Data engineering |
| Data Engineer | Builds and maintains the data flow so data is correct, on time, and easy to query |

### Data flow

| Step | Stage | Example |
| --- | --- | --- |
| 1 | Sources | MongoDB, payments, GPS |
| 2 | Pipeline (ETL) | Moves data automatically |
| 3 | Data Lake | Raw data stored |
| 4 | Cleaned data | Duplicates removed, formats fixed |
| 5 | Warehouse tables | Organised for reports |
| 6 | Dashboard | "Top biryani restaurants" |

---

## 2. Lesson 1 – Core Terms

| Term | Meaning | Food app example |
| --- | --- | --- |
| Data source | Anywhere data comes from | MongoDB, payment logs, GPS |
| OLTP database | atabase the app uses to *run* | My MongoDB |
| Data pipeline | Automatically moves data from sources to analysis storage | Nightly copy of orders |
| ETL | Extract → Transform → Load (see section 3) | Pull orders → clean → save |
| Data lake | Cheap storage for ALL raw data (messy) | ADLS (Azure), S3 (AWS) |
| Data warehouse | Clean, organised tables for fast reports | Sales tables for business team |

### Why not run reports on MongoDB directly?

| Reason | Explanation |
| --- | --- |
| Slows the live app | Heavy reports compete with customers placing orders (dinner rush!) |
| Not built for it | Fast for "get order #123", slow for "sum all orders by restaurant by hour" |
| Messy data | Data is messy and spread across many sources |

### Lake vs Warehouse

|  | Data Lake | Data Warehouse |
| --- | --- | --- |
| Analogy | Storeroom | Supermarket |
| Data | Raw, everything kept | Clean, organised |
| State | Messy | Ready to use |

---

## 3. ETL – Extract, Transform, Load

| Item | Details |
| --- | --- |
| Definition | The 3 steps every data pipeline follows to turn raw data into useful data |

### The 3 steps

| Step | What it means | Food app example |
| --- | --- | --- |
| E – Extract** | Pull data out of the sources | Read yesterday's orders from MongoDB, payments from gateway logs |
| T – Transform** | Clean, fix, combine and reshape the data | Remove duplicates, fix dates, convert paise → rupees, join orders with restaurants, calculate totals |
| L – Load** | Save the result where it will be used | Write clean table to warehouse / Gold layer |

### ETL flow example

| Extract (inputs) | Transform (work) | Load (output) |
| --- | --- | --- |
| MongoDB orders | Remove duplicates | `daily_sales` table |
| Payment logs | Fix dates & formats | Used by dashboard |
| Restaurant list | Join + calculate totals | — |

### Common transformations

| Type | What it does | Example |
| --- | --- | --- |
| Cleaning | Remove duplicates, handle missing or wrong values | Drop repeated order IDs |
| Standardising | Same formats and spellings everywhere | "Hyd" → "Hyderabad" |
| Joining | Combine tables | Orders + restaurants |
| Aggregating | Summarise data | Total sales per city per day |
| Filtering | Keep only what's needed | Only paid orders |

### ETL vs ELT

|  | ETL | ELT |
| --- | --- | --- |
| Order | tract → Transform → **Load** | Extract → **Load** → Transform |
| Where cleaning happens | Before saving | After saving raw data |
| Raw data kept? | Usually no | **Yes**, always |
| Used in | Older systems | Modern lakehouses (**Databricks**) |

### ELT mapped to Medallion layers in Databricks

| ELT step | Layer movement |
| --- | --- |
| Extract + Load | Sources → 🥉 Bronze |
| Transform (clean) | 🥉 Bronze → 🥈 Silver |
| Transform (aggregate) | 🥈 Silver → 🥇 Gold |

| Key point | Databricks mostly uses **ELT**: land raw data first, then transform step by step |
| --- | --- |

---

## 4. Lesson 2 – Processing, Formats, Layers

### Batch vs Streaming

|  | Batch | Streaming |
| --- | --- | --- |
| When | Every hour / day | Every few seconds |
| Example | Yesterday's sales report | Live delivery tracking |
| Difficulty | Easier (most DE work) | Harder |

### File Formats

| Format | How it works | Pros | Cons | Memory trick |
| --- | --- | --- | --- | --- |
| CSV / JSON | Plain text, row by row | Easy to read | Slow & large for big data | Notebook |
| Parquet | Stores data *column by column* + compressed | Reads only needed columns → fast & small | Not human-readable | Organised file cabinet |
| Delta | Parquet + transaction log | Safe updates, undo, time travel | Needs Delta-aware tools | Cabinet + logbook of every change |

| Note | Delta is the default format in Databricks |
| --- | --- |

### Medallion Architecture

| Layer | Contents | Example | Similar to |
| --- | --- | --- | --- |
| 🥉 Bronze | Raw, as received | Order JSON from MongoDB, with duplicates | Lake side |
| 🥈 Silver | Cleaned & joined | Deduped, dates fixed, joined with restaurant names | — |
| 🥇 Gold | Business-ready summaries | Daily sales per restaurant per city | Warehouse side |

| Key point | l three layers in one place = **Lakehouse** |
| --- | --- |

---

## 5. What is Spark?

| Item | Details |
| --- | --- |
| Definition | Engine that processes data too big for one computer |
| How | Split → process in parallel on many machines → combine |
| Analogy | 10 crore exam papers → split into 100 stacks → 100 workers count → add results |

### JS vs PySpark

```javascript
// JS (in memory, small data)
orders.filter(o => o.status === "paid").map(o => o.amount)
```

```python
# PySpark (distributed, huge data)
orders.filter(orders.status == "paid").select("amount")
```

|  | JavaScript | PySpark |
| --- | --- | --- |
| Data size | Small, fits in memory | Huge, spread across machines |
| Runs on | One computer | Many computers |
| Syntax | Similar idea | Similar idea |

### Core Spark terms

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

| Step | What happens |
| --- | --- |
| 1 | Start with 50 crore orders |
| 2 | Spark splits them into 200 partitions |
| 3 | Driver assigns partitions to 4 executors (\~50 each) |
| 4 | Each executor sums sales per city for its partitions |
| 5 | Driver combines results → final answer |

### Transformation vs Action

```python
paid = orders.filter(orders.status == "paid")      # transformation: nothing runs
by_city = paid.groupBy("city").sum("amount")       # transformation: still nothing
by_city.show()                                     # action: NOW Spark runs it all
```

| Type | Runs immediately? | Examples |
| --- | --- | --- |
| Transformation | ✘ No | `filter`, `select`, `groupBy`, `join`, `withColumn` |
| Action | ✔ Yes | `show()`, `count()`, `collect()`, `write` |

### Key points

| Point | Details |
| --- | --- |
| Clusters cost money | Start before running code, stop when done |
| More executors | More partitions processed in parallel → faster |
| Notebooks | Can mix Python, SQL and notes |
| Real pipelines | Run as **Jobs** on a schedule (e.g. every night at 2 AM) |

---

## 7. Role of Databricks

| Item | Details |
| --- | --- |
| Definition | The workshop where data engineers build and run pipelines that turn messy raw data into clean tables |

| Need | Databricks provides |
| --- | --- |
| Process huge data | Spark, ready to use (no server setup) |
| Reliable storage | Delta Lake on top of the data lake |
| Lake + warehouse in one | Lakehouse |
| Write logic | Notebooks (PySpark / SQL) |
| Run on schedule | Jobs / Lakeflow |

| Comparison | Meaning |
| --- | --- |
| Spark vs Databricks | Spark = engine · Databricks = car built around it |
| Data engineering vs Databricks | Data engineering = the job · Databricks = one tool for it (like Express for backend) |
| Alternatives | Snowflake, AWS Glue, Azure Data Factory, Airflow |
