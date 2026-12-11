---
title: "Q&A 1 – LLM fundamentals (22 questions)"
created: 2026-12-11
updated: 2026-12-11
---

# LLM fundamentals – interview Q&A

> [!TIP]
> Answer in 3 layers: **one-line definition → how it works → why it matters in practice**. Interviewers reward the "why it matters" part most.

### 1. What is a Large Language Model?

A neural network (almost always a transformer) trained on huge amounts of text to predict the next token. Scaling data, parameters and compute – plus instruction and preference tuning – lets it follow instructions, write code, summarise and reason.

### 2. What is a token?

The unit a model reads and writes – usually a sub-word piece created by a tokenizer such as BPE. In English 1 token ≈ 4 characters ≈ 0.75 words; Indian languages and code often use more tokens per word. Cost, context limits and speed are all measured in tokens.

### 3. What is a context window?

The maximum number of tokens (input + output) the model can attend to in one call. Bigger windows let you pass more documents, but cost more, are slower, and models can miss information buried in the middle ("lost in the middle").

### 4. Explain the transformer architecture simply.

Text → tokens → embeddings + position information → a stack of layers, each with **self-attention** (tokens look at each other) and a **feed-forward network** (per-token processing), with residual connections and layer norm → a final layer that outputs a probability for every token in the vocabulary. Attention processes all tokens in parallel, which is why transformers replaced RNNs.

### 5. How does self-attention work?

Each token produces a Query, Key and Value vector. Attention scores = softmax(Q·Kᵀ / √d); the output for a token is the score-weighted sum of all Values. This lets every token pull information from any other token regardless of distance. Cost grows with the square of sequence length (O(n²)).

### 6. Why multi-head attention?

Several attention heads run in parallel, each with its own projections, so different heads can learn different relationships (syntax, coreference, position). Their outputs are concatenated and projected back.

### 7. Encoder-only vs decoder-only vs encoder-decoder?

- **Encoder-only** (BERT): sees the whole text both ways – good for classification and embeddings.
- **Decoder-only** (GPT, Llama, Claude): causal, predicts next token – used for generation; almost all modern LLMs.
- **Encoder-decoder** (T5, original transformer): encode input, decode output – translation and summarisation.

### 8. Why do transformers need positional encoding?

Attention by itself ignores word order. Position is injected with sinusoidal or learned embeddings, or – in most modern LLMs – **RoPE** (rotary position embeddings), which also makes it easier to extend context length.

### 9. How are chat LLMs trained?

1. **Pre-training:** next-token prediction on trillions of tokens. 2) **Supervised fine-tuning (SFT):** instruction → good response pairs. 3) **Preference tuning:** RLHF, DPO or AI feedback to make answers helpful, honest and safe. Reasoning models add RL on verifiable tasks like maths and code.

### 10. What is RLHF?

Humans rank several model answers → a **reward model** learns to predict those preferences → the LLM is optimised (e.g. with PPO) to maximise reward, with a KL penalty so it doesn't drift too far from the original. **DPO** gets a similar result directly from preference pairs without a separate reward model.

### 11. Explain temperature, top-k and top-p.

Temperature divides the logits before softmax: low (0–0.3) = focused and repeatable; high (0.8+) = more varied. **Top-k** samples only from the k most likely tokens; **top-p** (nucleus) from the smallest set whose probabilities add up to p. Use low temperature for extraction/classification, higher for brainstorming.

### 12. What are embeddings?

Dense vectors that represent meaning – texts with similar meaning have vectors close together. Used for semantic search, RAG, clustering, deduplication, recommendations and classification.

### 13. Cosine similarity vs dot product vs Euclidean distance?

Cosine compares direction (ignores length); dot product includes length; Euclidean is straight-line distance. Most embedding models output normalised vectors, so cosine and dot product give the same ranking – use whatever your vector DB is optimised for.

### 14. Why do LLMs hallucinate, and how do you reduce it?

They generate the most *plausible* continuation, not a verified fact; gaps or outdated training data and pressure to always answer make it worse. Reduce it with RAG grounding, citations, tool use (search, calculators, DBs), instructions that allow "I don't know", lower temperature, structured outputs and faithfulness evals.

### 15. What is the KV cache?

During generation the model stores the Key/Value tensors of all previous tokens so each new token doesn't recompute them. It makes decoding much faster but uses GPU memory that grows with context length × batch size – often the main memory bottleneck in serving.

### 16. Prefill vs decode?

**Prefill** processes the whole prompt in parallel (compute-bound) and sets **time-to-first-token**. **Decode** generates one token at a time (memory-bandwidth-bound) and sets **tokens per second**. Long prompts hurt TTFT; long outputs hurt total latency.

### 17. What is quantization?

Storing weights (and sometimes activations or the KV cache) in lower precision – FP16 → INT8 / INT4 – to cut memory and speed up inference with a small quality loss. Common formats and methods: GPTQ, AWQ, GGUF (llama.cpp / Ollama), bitsandbytes.

### 18. What is a Mixture of Experts (MoE) model?

Feed-forward layers are split into many "experts" and a router sends each token to only a few of them. Total parameters are huge but compute per token is much smaller, giving big-model quality at lower inference cost (e.g. Mixtral, DeepSeek models). Downside: all experts must still fit in memory.

### 19. Open-weight vs closed models – how do you choose?

Closed APIs (GPT, Claude, Gemini): best quality, no infra, fast to start; data goes to a vendor and cost scales with usage. Open-weight (Llama, Qwen, Mistral, Gemma): full control, on-prem/privacy, fine-tuning, cheaper at high volume, but you run and scale GPUs. Decide on quality needed, data sensitivity, volume, latency and team skills – many companies use both.

### 20. What are reasoning ("thinking") models?

Models trained, usually with reinforcement learning, to produce a long internal chain of thought before answering. Much better at maths, code, planning and multi-step problems, but slower and more expensive; many APIs let you set a thinking budget. Use them selectively for hard steps.

### 21. What are scaling laws?

Loss falls predictably as you scale parameters, data and compute. The Chinchilla result showed many models were under-trained: compute-optimal training uses roughly 20 tokens per parameter. Today models are often trained far beyond that because smaller, over-trained models are cheaper to serve.

### 22. What is perplexity?

The exponential of the average negative log-likelihood the model assigns to real text – lower means the model predicts the text better. Good for comparing language models on the same data, but it doesn't measure whether answers are correct or useful for your task.
