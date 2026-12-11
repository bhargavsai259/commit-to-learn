---
title: "Q&A 2 – Prompting, APIs and structured output (16 questions)"
created: 2026-12-11
updated: 2026-12-11
---

# Prompting, APIs and structured output – interview Q&A

### 1. System prompt vs user prompt?

The **system prompt** sets persistent behaviour: role, rules, tone, output format, tool policies. The **user prompt** carries the specific request. Keep stable instructions in the system prompt (also good for prompt caching) and per-request data in user messages.

### 2. Zero-shot vs few-shot prompting?

Zero-shot gives only instructions; few-shot adds a handful of input → output examples. Few-shot helps with format, tone and edge cases, but costs tokens and the model can copy the examples too closely – use varied, representative examples.

### 3. What is chain-of-thought prompting, and when does it help?

Asking the model to reason step by step before answering. It helps on maths, logic and multi-step problems. With reasoning models that already think internally, explicit CoT matters less; for production you often hide the reasoning and only return the final answer.

### 4. How do you get reliable JSON from an LLM?

Use the provider's **structured output / JSON-schema mode** or tool calling instead of "please reply in JSON". Validate with Pydantic; on failure, retry with the validation error in the prompt. Keep schemas flat and simple, use enums for categories and low temperature. Libraries like `instructor` wrap this.

### 5. How does function / tool calling work?

You send tool definitions (name, description, JSON schema). The model replies with a tool name + arguments instead of text. **Your code** runs the function and sends the result back; the model then continues or calls another tool. The model never executes anything itself, so you control permissions and validation.

### 6. How would you reduce LLM costs?

Route simple requests to smaller models; use prompt caching for long static prefixes; trim prompts and send only relevant context (RAG); cap output tokens; cache full responses for repeated questions; use batch APIs for offline jobs; fine-tune or distil a small model for high-volume narrow tasks. Measure cost per request before and after.

### 7. How would you reduce latency?

Stream tokens so users see output immediately; pick a faster model; shorten outputs; run independent calls in parallel; cache responses and prompt prefixes; reduce retrieved context; keep servers close to the API region; avoid unnecessary chained calls.

### 8. What is prompt caching?

The provider stores the processed form of a repeated prompt prefix (system prompt, documents, tool definitions). Later requests with the same prefix are cheaper and have lower time-to-first-token. Put static content first and variable content last to maximise hits.

### 9. How do you handle rate limits and API failures?

Retry 429/5xx errors with exponential backoff + jitter, set timeouts, use queues for bursts, track token-per-minute budgets, and fall back to another model or provider (e.g. via LiteLLM). Make operations idempotent so retries don't duplicate side effects.

### 10. What is prompt injection and how do you defend against it?

Untrusted text (user input, web pages, emails, retrieved docs) containing instructions that hijack the model. Defences: clearly separate and label untrusted content, give tools least privilege, require human approval for risky actions, validate outputs, filter with classifiers, and never put secrets in prompts. No defence is perfect, so limit what a hijacked model *can* do.

### 11. How do you manage and version prompts?

Treat prompts as code: store them in the repo or a prompt registry (e.g. Langfuse), version them, review changes in PRs, run the eval set before deploying, and log the prompt version with every request so you can trace regressions.

### 12. What makes a good prompt?

Clear task and audience, relevant context, explicit constraints, the exact output format, examples for tricky cases, and instructions for edge cases ("if the answer isn't in the context, say so"). Use delimiters or XML tags to separate sections. Then iterate against an eval set, not by gut feel.

### 13. How do you implement streaming end-to-end?

Call the API with `stream=true`, read the server-sent events, and forward chunks to the frontend over SSE or WebSockets. Handle partial tool-call arguments, cancellation when the user stops, and save the final full message for history and logging.

### 14. What is model routing / cascading?

Routing: classify each request (rules or a small model) and send easy ones to a cheap model and hard ones to a strong model. Cascading: try the cheap model first and escalate if confidence or validation fails. Can cut cost a lot with little quality loss.

### 15. Do token counts differ between models?

Yes – each model family has its own tokenizer, so the same text can be a different number of tokens. Use the provider's token-counting tool when estimating cost or checking context limits.

### 16. What is self-consistency?

Generate several answers (with temperature &gt; 0) and take the majority or most consistent one. It improves accuracy on reasoning tasks at the cost of more calls; also useful as a confidence signal.
