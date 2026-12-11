---
title: "Step 3 – LLM APIs and prompting: topics, libraries, projects"
created: 2026-12-11
updated: 2026-12-11
---

# Step 3 – LLM APIs and prompt engineering

> [!TIP]
> **Time:** \~1 month. **Goal:** reliably get useful, structured output from any LLM through its API – the core of the daily job.

## Topics to learn

- [ ] Chat format: system / user / assistant messages, conversation history
- [ ] Prompting techniques: clear instructions, examples (few-shot), step-by-step reasoning, delimiters / XML tags
- [ ] **Structured output:** JSON mode and JSON-schema outputs, validated with Pydantic
- [ ] **Function / tool calling:** let the model call your Python functions
- [ ] Streaming responses token-by-token
- [ ] Parameters: temperature, max tokens, stop sequences
- [ ] Cost and latency: input vs output tokens, prompt caching, batching
- [ ] Reliability: rate limits, retries with backoff, timeouts, fallbacks to another model
- [ ] Multimodal input: images and PDFs
- [ ] Choosing a model: big vs small, closed vs open, price vs quality
- [ ] Security basics: prompt injection, never trusting model output blindly

## Libraries

| Library | What it is for |
| --- | --- |
| `openai` | OpenAI SDK (also works with many OpenAI-compatible providers) |
| `anthropic` | Claude SDK |
| `google-genai` | Gemini SDK |
| `litellm` | One interface for 100+ model providers; easy switching and fallbacks |
| `instructor` | Get Pydantic objects back from LLMs (structured output) |
| `ollama` | Python client for local open models |
| `tenacity` | Retries with exponential backoff |
| `tiktoken` | Count tokens before you send |
| `Streamlit` / `Gradio` | Chat UIs for demos |

## Mini-projects

- [ ] **Ticket summariser:** support ticket in → JSON out (`summary`, `priority`, `category`) validated with Pydantic
- [ ] **Streaming chatbot:** Streamlit chat with history and a system prompt you can edit
- [ ] **Tool-calling bot:** model decides when to call a weather API and a calculator function
- [ ] **Resume parser:** PDF resume → structured JSON (skills, years, roles)
- [ ] **Model shoot-out:** same 10 prompts across 3 models via `litellm`; table of cost, latency and quality
- [ ] **Prompt-injection test:** try to break your own bot and add defences

## Resources

- Anthropic docs – Prompt engineering guide
- OpenAI Cookbook (GitHub)
- DeepLearning.AI short courses (free) on prompting and function calling
- Instructor docs – structured output patterns

> [!NOTE]
> Done when: you can build a chatbot that calls tools and always returns valid JSON, and explain its cost per request.
