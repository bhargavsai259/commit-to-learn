---
title: "Q&A 7 – LLM system design and behavioural (14 questions)"
created: 2026-12-11
updated: 2026-12-11
---

# LLM system design and behavioural – interview Q&A

> [!TIP]
> Framework for any LLM design question (45 min):**
>
> 1. Clarify: users, scale, latency, data sensitivity, accuracy needs, budget
> 2. High-level flow: input → guardrails → retrieval/tools → LLM → validation → output
> 3. Deep-dive: data/indexing, model choice, prompts, agents
> 4. Evals and monitoring
> 5. Cost, latency, scaling, failure modes, security

## System design questions

### 1. Design a customer-support chatbot for 1 million users.

Clarify channels, languages, what it can do (answer FAQs vs act on orders). **Flow:** auth → input guardrails → intent router (small model) → RAG over help-centre + policies (hybrid search + rerank) and tools for order status/refunds with strict permissions → answer with citations → output checks → human handoff when confidence is low or user asks. **Scale:** stateless API pods, Redis for session history and caching, queue for spikes, model routing (cheap model for FAQs, strong for complex), provider fallback. **Evals:** resolution rate, escalation rate, CSAT, sampled judge scores, golden set in CI. **Risks:** injection, wrong refunds (approval limits), PII in logs.

### 2. Design "chat with company documents" with per-user permissions.

Connectors sync Drive/SharePoint/Confluence with ACLs → parse + chunk + embed, storing ACL, source and timestamp metadata → vector DB (or pgvector) + BM25. At query time get the user's groups and **filter by permissions before retrieval**; rerank; answer with links. Incremental sync via webhooks; delete on revoke. Evals for retrieval and faithfulness; audit logs of who saw what.

### 3. Design an AI code-review bot for pull requests.

GitHub webhook on PR → fetch diff + related files (repo index / code search for context) → run linters and tests first (cheap, deterministic) → LLM reviews per file with a checklist (bugs, security, style) → structured comments with line numbers, severity and confidence → post only high-confidence comments to avoid noise. Store accept/dismiss feedback to improve prompts; evals on past PRs with known bugs; limit cost per PR; never auto-merge.

### 4. Design an eval and monitoring pipeline for an LLM feature.

Golden dataset in Git → eval runner (promptfoo/DeepEval) in CI on every prompt/model/code change with pass thresholds → tracing in production (Langfuse) → sample N% of traffic for LLM-judge scoring → dashboards for quality, cost, latency → alerts on drops → user feedback and failures flow back into the golden set → A/B framework for comparisons.

### 5. Design a text-to-SQL analytics assistant.

Give the model the schema (table/column descriptions, sample values, relationships) – retrieve only relevant tables for large schemas – plus few-shot question→SQL examples. Generate SQL → validate (parse, allow-list SELECT only, row limits) → run on a **read-only replica** with timeouts → on error, feed the error back for one retry → summarise results and show the SQL for transparency. Evals: execution accuracy on a question set. Enforce row-level security from the user's role.

### 6. Your LLM feature costs too much. How do you cut cost by 50%?

Measure first: cost per request by component. Then: route easy requests to smaller models, enable prompt caching, trim system prompts and retrieved context, cap output length, cache repeated answers, batch offline work, remove unnecessary chained calls, and consider a fine-tuned small model for the highest-volume task. Verify quality with evals after each change.

### 7. Design a multilingual (e.g. Hindi/Telugu/English) voice assistant.

Speech-to-text that supports Indian languages and code-mixing → language detection → LLM with multilingual ability (or translate-pivot) + RAG/tools → text-to-speech in the user's language. Focus on latency: streaming STT/LLM/TTS, short responses, interruption handling. Evals per language with native speakers; handle transliteration and mixed scripts.

### 8. Design a document-extraction pipeline (e.g. invoices).

Upload → queue → OCR / layout parsing (or a vision LLM) → LLM extracts fields into a strict JSON schema (Pydantic) → validation rules (totals add up, GSTIN format, dates) → confidence scoring → low-confidence docs go to human review → corrections become training/eval data. Track field-level accuracy; batch processing for throughput and cost.

## Behavioural / project questions

### 9. Walk me through an LLM project you built.

Use **STAR**: Situation (problem + users), Task (your role), Action (architecture, key choices and why, what failed and how you fixed it), Result (metrics: accuracy, eval scores, latency, cost, users). Have a diagram ready. This is the most important question – prepare 2 projects deeply.

### 10. Tell me about a time an LLM feature failed or behaved badly.

Describe the failure (e.g. hallucinated policy, prompt injection, cost spike), how you detected it (monitoring, user report), root-cause via traces, the fix (retrieval change, guardrail, eval case added), and what process changed so it can't recur.

### 11. How did you choose between models or frameworks?

Show a method: defined criteria (quality on our eval set, latency, cost, privacy, ecosystem), ran a small benchmark, picked the simplest option that met the bar, and kept the design swappable (e.g. LiteLLM, thin wrappers instead of deep framework lock-in).

### 12. How do you explain LLM limitations to non-technical stakeholders?

Set expectations: it's probabilistic, it can be wrong, so we add grounding, human review for high-stakes actions and measure quality with evals. Show metrics and examples rather than promises; agree on acceptable error rates and fallback paths.

### 13. How do you keep up with the field?

Follow official model/provider release notes and engineering blogs, read key papers' summaries, try new models on your own eval set, build small experiments, and follow a few trusted practitioners. Mention something concrete you tried recently.

### 14. Why do you want to be an LLM engineer?

Connect your background (e.g. full-stack/dashboard work) to building AI features end to end, give an example of something you built with LLMs, and show interest in production quality – evals, reliability, cost – not just demos.
