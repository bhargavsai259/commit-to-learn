---
title: "Q&A 5 – Evals, LLMOps and security (16 questions)"
created: 2026-12-11
updated: 2026-12-11
---

# Evals, LLMOps and security – interview Q&A

### 1. Why is evaluating LLM apps hard?

Outputs are open-ended text, there are many valid answers, results are non-deterministic, and quality depends on context (retrieval, tools). Classic accuracy metrics rarely fit, so you combine automatic checks, LLM judges and human review.

### 2. How do you build an eval dataset?

Start from real user questions (logs) plus edge cases and known failures; aim for 50–200 cases covering each feature and risk. Add expected answers or grading criteria, have domain experts check them, and keep growing the set from production failures. Version it like code.

### 3. What is LLM-as-a-judge? What are its pitfalls?

Using an LLM with a rubric to grade outputs (correctness, faithfulness, tone). Pitfalls: position bias (prefers first option), verbosity bias (prefers longer answers), self-preference, inconsistency. Mitigate with clear rubrics, binary or small-scale scores, swapping order in pairwise tests, and validating the judge against human labels.

### 4. Offline vs online evaluation?

**Offline:** run the eval set before release (in CI) to catch regressions. **Online:** measure in production – user feedback, task completion, escalation rates, sampled outputs graded by judges, and A/B tests. You need both.

### 5. What would you monitor for an LLM app in production?

Latency (time-to-first-token, p50/p95), tokens and cost per request/user/feature, error and timeout rates, tool-call failures, guardrail triggers, user feedback, eval scores on sampled traffic, and retrieval quality. Alert on spikes and drift.

### 6. What is LLM tracing / observability?

Recording every step of a request – prompts, model responses, retrieved docs, tool calls, latency, tokens, cost – as a linked trace. Tools: Langfuse, LangSmith, Arize Phoenix, OpenTelemetry. Essential for debugging agents and RAG.

### 7. How do you test non-deterministic outputs?

Use temperature 0 where possible, assert *properties* instead of exact strings (valid JSON, contains required fields, cites a source, under N words), use semantic similarity or LLM judges, run multiple samples and check pass rates, and set thresholds rather than exact matches.

### 8. What are guardrails?

Checks around the model: **input** guardrails (block off-topic, abusive or injection attempts, mask PII) and **output** guardrails (schema validation, toxicity, PII leakage, hallucination/faithfulness checks, policy rules). Implemented with rules, classifiers or libraries like Guardrails AI and NeMo Guardrails.

### 9. Name some OWASP Top 10 risks for LLM applications.

Prompt injection, sensitive information disclosure, supply-chain risks (models, packages), data and model poisoning, improper output handling (e.g. running model output as code/SQL), excessive agency, system prompt leakage, vector/embedding weaknesses, misinformation, and unbounded consumption (cost / denial of service).

### 10. How do you handle PII and sensitive data?

Minimise what you send; detect and mask PII before calling the model (e.g. Presidio) and unmask after if needed; use providers with zero-data-retention or regional hosting; encrypt and restrict logs; apply access control in retrieval; comply with laws like India's DPDP Act and GDPR.

### 11. Describe a production architecture for an LLM app.

Frontend → API gateway (auth, rate limits) → app service (FastAPI) with prompt templates, retrieval, tool layer and guardrails → LLM provider(s) via a gateway with fallbacks → vector DB + relational DB → cache (Redis) → queue/workers for long jobs → tracing, metrics and eval pipeline. Deployed in containers with CI/CD that runs evals.

### 12. Exact caching vs semantic caching?

Exact caching returns a stored answer for an identical request – safe. Semantic caching returns an answer for a *similar* request (embedding match) – saves more but risks wrong answers when small wording changes meaning, and must respect user permissions and data freshness. Use strict thresholds.

### 13. How do you roll out a prompt or model change safely?

Run the eval suite in CI, compare to the baseline, then shadow-test or canary-release to a small % of traffic, watch metrics and feedback, A/B test if needed, and keep a quick rollback by versioning prompts and model configs.

### 14. Why are BLEU and ROUGE weak metrics for LLMs?

They count word overlap with a reference, so a correct answer worded differently scores low and a wrong answer with similar words can score high. They're fine for narrow tasks like translation benchmarks, but for chat and RAG use semantic, task-specific and judge-based metrics.

### 15. How do you measure hallucination?

For grounded tasks, measure **faithfulness**: split the answer into claims and check each against the provided context (NLI models or LLM judges). Check citations actually support statements. For open questions, compare with reference answers or verify with tools. Track the rate over time.

### 16. How would you estimate monthly cost for an LLM feature?

Cost per request = input tokens × input price + output tokens × output price (+ embeddings, reranking, tool calls). Multiply by requests per day × 30. Then subtract savings from caching and routing. Example structure: 100k requests/day × (2,000 in + 300 out tokens) – always state assumptions and look up current prices.
