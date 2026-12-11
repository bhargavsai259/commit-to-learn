---
title: "Step 8 – Capstone projects and interview prep"
created: 2026-12-11
updated: 2026-12-11
---

# Step 8 – Capstone projects and interview prep

> [!TIP]
> **Goal:** 2–3 portfolio projects that combine everything (APIs + RAG + agents + evals + deployment), then interview practice. Recruiters look at your GitHub before your certificates.

## Capstone 1 – "Ask my notes" (RAG + evals)

A chat app over this commit-to-learn repo: it reads the `content/` READMEs through the GitHub API, answers questions with links to the right note, and stays up to date when you commit.

- [ ] Ingest READMEs via GitHub API; re-index on new commits (GitHub Action or webhook)
- [ ] Hybrid search (pgvector + BM25) + reranker
- [ ] Answers with citations linking to the note
- [ ] 30-question eval set, Ragas scores in the README
- [ ] Langfuse tracing; FastAPI backend; deployed with a public demo link

**Stack:** FastAPI, LlamaIndex or plain Python, Postgres + pgvector, sentence-transformers / embedding API, Cohere or bge reranker, Ragas, Langfuse, Docker.

## Capstone 2 – Dev-workflow agent (agents + MCP)

An agent that takes a GitHub issue, explores the repo, proposes a fix, runs tests and opens a draft PR – asking for approval before pushing.

- [ ] Tools: read files, search code, run tests, create branch / PR (via MCP servers)
- [ ] LangGraph (or Claude Agent SDK / OpenAI Agents SDK) with a human-approval node
- [ ] Guardrails: max steps, cost cap, allow-listed commands, sandboxed execution
- [ ] Eval: success rate on 10 small seeded issues
- [ ] Trace of a full run shown in the README

**Stack:** LangGraph, `mcp` / FastMCP, GitHub API, Docker sandbox or e2b, Langfuse.

## Capstone 3 – Domain assistant (pick an industry)

E.g. an e-commerce support bot, a resume-to-job matcher, or a SQL analyst that answers business questions over a database.

- [ ] Tool calling to real data (SQL, APIs) + RAG over policies / docs
- [ ] Structured outputs validated with Pydantic
- [ ] Guardrails: PII masking, refuse off-topic, prompt-injection tests
- [ ] Cost per conversation and latency on a small dashboard
- [ ] Optional: a fine-tuned small model for one sub-task, compared with a big model

## Make each project count

| Item | Why it matters |
| --- | --- |
| README with architecture diagram (Mermaid) | Shows you can design systems |
| Eval scores and what you changed to improve them | Proves engineering rigour |
| 2-minute demo video / GIF | Recruiters rarely run code |
| Cost per request and latency numbers | Shows production thinking |
| Live link | Proof that it actually works |
| Short blog post on trade-offs | Communication – big plus in interviews |

## Interview prep

### Concepts they ask about

- [ ] Tokens, embeddings, attention, context windows, temperature
- [ ] RAG design: chunking choices, hybrid search, reranking, how you evaluated it
- [ ] Agents: when to use a workflow vs an agent; how you stop runaway loops
- [ ] Hallucinations: causes and mitigations
- [ ] Fine-tuning vs RAG vs prompting – when each wins
- [ ] Cost and latency optimisation (caching, smaller models, batching, streaming)
- [ ] Security: prompt injection, data leakage, excessive agency

### LLM system-design practice (45 min each)

- [ ] Design a customer-support chatbot for 1M users
- [ ] Design "chat with your company docs" with permissions per user
- [ ] Design a coding assistant / code-review bot
- [ ] Design an eval and monitoring pipeline for an LLM feature

### Coding rounds

- [ ] Python + DSA basics still appear (see the DSA category)
- [ ] Live task: build a small RAG or tool-calling script in 45–60 minutes
- [ ] SQL questions (see the SQL category)

### Job search

- [ ] Titles to search: LLM Engineer, GenAI Engineer, AI Engineer, Applied AI Engineer, ML Engineer (GenAI)
- [ ] Where: LinkedIn, Naukri, Wellfound (startups), company career pages of GCCs and AI-first startups
- [ ] Tailor the resume: lead with shipped LLM projects + metrics

> [!NOTE]
> Done when: 2+ deployed projects with evals and READMEs, and you can whiteboard an LLM system design end to end.
