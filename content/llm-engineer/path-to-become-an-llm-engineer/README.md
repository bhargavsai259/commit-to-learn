---
title: "Path to become an LLM Engineer"
created: 2026-12-11
updated: 2026-12-11
---

# Path to become an LLM Engineer

> [!TIP]
> An LLM engineer builds apps on top of existing models (no need to train your own). Already coding? You can be job-ready in about 6–9 months, so start at step 3.

## The 4 skills that pay the most

| Skill | What it means | Example project |
| --- | --- | --- |
| LLMs | Calling models (GPT, Claude, Llama) through APIs and writing good prompts | Chatbot that summarises support tickets |
| RAG | Giving the model your own documents to answer from (Retrieval-Augmented Generation) | "Chat with our company PDFs" |
| Agentic AI | The model uses tools and takes steps on its own | Agent that reads Jira, writes code and opens a PR |
| MLOps / LLMOps | Deploying, monitoring, testing and cost-controlling AI apps | Tracking accuracy, latency and token cost in prod |

## Roadmap

| Step | What to learn | Time | Why |
| --- | --- | --- | --- |
| 1 | Python, APIs, Git, basic SQL | 1–2 mo | Asked for in almost every AI job |
| 2 | ML basics: embeddings, tokens, how transformers work (concepts, not math) | 1 mo | To understand why models behave as they do |
| 3 | LLM APIs and prompt engineering: structured output, function calling | 1 mo | The core of the daily work |
| 4 | RAG: chunking, embeddings, vector DBs (pgvector, Pinecone, Chroma), reranking | 1–2 mo | The most common thing companies build |
| 5 | Agents: tool use, MCP, LangGraph / OpenAI Agents SDK / Claude Agent SDK | 1–2 mo | The fastest-growing area |
| 6 | Evals and LLMOps: testing outputs, tracing (Langfuse, LangSmith), Docker, cloud deploy | 1 mo | What separates hobbyists from people companies hire |
| 7 | Optional: fine-tuning (LoRA), open models (Llama, Mistral), vLLM | Later | For senior or specialist roles |

## Progress

- [ ] Step 1 – Python, APIs, Git, SQL
- [ ] Step 2 – ML basics
- [ ] Step 3 – LLM APIs and prompting
- [ ] Step 4 – RAG
- [ ] Step 5 – Agents
- [ ] Step 6 – Evals and LLMOps
- [ ] Step 7 – Fine-tuning (optional)

## Portfolio that gets interviews

- [ ] RAG app over real documents, with an evaluation score (RAG + evals)
- [ ] Agent that calls 2–3 real tools or APIs (agentic skills)
- [ ] Deployed app with logging and cost tracking (LLMOps)
- [ ] Blog post or README explaining your design trade-offs (communication)

## Salary snapshot (2026)

| Market | Range |
| --- | --- |
| India – NLP/LLM Engineer | ₹12L–₹40L |
| India – senior GenAI/LLM specialist | ₹50 LPA–₹2 Cr total pay |
| US – NLP/LLM Engineer | $140K–$220K |

> [!NOTE]
> Interviewers care more about deployed projects with evals than about certificates.

```mermaid
flowchart LR
  A[Python + APIs] --> B[ML basics] --> C[LLM APIs] --> D[RAG] --> E[Agents] --> F[Evals + LLMOps] --> G[Fine-tuning]
```
