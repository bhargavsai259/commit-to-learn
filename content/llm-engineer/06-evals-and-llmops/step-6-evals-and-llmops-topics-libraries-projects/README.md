---
title: "Step 6 – Evals and LLMOps: topics, libraries, projects"
created: 2026-12-11
updated: 2026-12-11
---

# Step 6 – Evals and LLMOps (production readiness)

> [!TIP]
> **Time:** \~1 month (then ongoing). **Goal:** prove your LLM app works, catch regressions before users do, and run it in production with tracing, cost control and safety. This is what separates hobby projects from hireable engineers.

## Topics to learn

### Evaluation

- [ ] Build a **golden dataset**: 30–100 real inputs with expected outputs
- [ ] Metric types: exact match, contains / regex, JSON-schema valid, semantic similarity
- [ ] **LLM-as-judge:** rubric-based grading, and checking the judge against humans
- [ ] RAG metrics: context recall / precision, faithfulness, answer relevance
- [ ] Agent metrics: task success rate, steps taken, tool-call errors
- [ ] Regression testing: run evals in CI on every prompt or model change
- [ ] A/B testing prompts and models with real traffic

### Operations

- [ ] **Tracing / observability:** every prompt, response, tool call, latency and token count
- [ ] Cost monitoring and budgets; caching (exact + semantic); choosing cheaper models per task
- [ ] Prompt versioning and config management
- [ ] Deployment: Docker, a cloud (AWS / GCP / Azure), serverless vs containers, streaming over HTTP
- [ ] Rate limits, queues and background jobs for long tasks
- [ ] **Guardrails:** input/output filtering, PII redaction, topic restrictions
- [ ] **Security:** OWASP Top 10 for LLM apps – prompt injection, data leakage, excessive agency
- [ ] User feedback loop: thumbs up/down → new eval cases

## Libraries and tools

| Tool | What it is for |
| --- | --- |
| `promptfoo` | Test prompts / models against test cases; runs in CI |
| `deepeval` | Pytest-style LLM evals (many ready-made metrics) |
| `ragas` | RAG-specific evaluation |
| `langfuse` | Open-source tracing, prompt management, evals |
| `langsmith` | Tracing and evals for LangChain / LangGraph apps |
| `arize-phoenix` | Open-source tracing and eval UI |
| `mlflow` | Experiment tracking, model / prompt registry |
| `opentelemetry` | Standard tracing across services |
| `guardrails-ai` / `nemoguardrails` | Validate and restrict inputs and outputs |
| `presidio` | Detect and mask PII |
| `redis` | Caching and rate limiting |
| `Docker` + `GitHub Actions` | Package and deploy; run evals on every PR |
| `Celery` / `arq` | Background jobs for long LLM tasks |

## Mini-projects

- [ ] **Golden set:** 30 test cases for your Step 4 RAG app
- [ ] **Evals in CI:** `promptfoo` or `deepeval` runs on every pull request in GitHub Actions; fails if score drops
- [ ] **LLM-as-judge:** grade answer quality with a rubric; compare with your own grades on 20 cases
- [ ] **Tracing:** add Langfuse to the RAG app and the agent; find the slowest step
- [ ] **Cost dashboard:** cost per request and per user; add caching and measure savings
- [ ] **Deploy:** RAG API in Docker on a cloud service with HTTPS, env-based secrets and health checks
- [ ] **Red-team suite:** 20 prompt-injection and data-leak attacks; add guardrails until they pass

## Resources

- Hamel Husain – blog posts on LLM evals ("Your AI product needs evals")
- OWASP Top 10 for LLM Applications
- Langfuse docs – tracing quickstart
- promptfoo docs – CI/CD integration
- "Designing Machine Learning Systems" – Chip Huyen (book)

> [!NOTE]
> Done when: every change to a prompt or model runs an eval in CI, and you can open a trace for any user request and see cost, latency and each step.
