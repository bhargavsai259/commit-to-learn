---
title: "Q&A 6 – Fine-tuning and model serving (16 questions)"
created: 2026-12-11
updated: 2026-12-11
---

# Fine-tuning and model serving – interview Q&A

### 1. When should you fine-tune instead of prompting or RAG?

When you need consistent style or format, a narrow task done cheaply by a small model, lower latency, or behaviour that's hard to describe in a prompt – and you have good examples. Don't fine-tune to add changing facts (use RAG). Always try prompting and RAG first and prove fine-tuning beats them on evals.

### 2. Full fine-tuning vs parameter-efficient fine-tuning (PEFT)?

Full fine-tuning updates all weights – best quality ceiling but needs lots of GPU memory and stores a full model copy per task. PEFT (LoRA, adapters, prefix tuning) trains a tiny fraction of parameters – much cheaper, small files per task, less forgetting, and usually close in quality.

### 3. How does LoRA work?

The original weight matrix W is frozen. LoRA learns a low-rank update ΔW = B·A, where A and B are small matrices with rank r (e.g. 8–64), added to selected layers (often attention projections). Only A and B are trained (often &lt;1% of parameters). At inference the update can be merged into W, so there's no extra latency.

### 4. What is QLoRA?

LoRA on top of a base model quantized to 4-bit (NF4) with tricks like double quantization and paged optimizers. It lets you fine-tune large models on a single consumer or cloud GPU with quality close to 16-bit LoRA.

### 5. How much data do you need to fine-tune?

For style/format or a narrow task, a few hundred to a few thousand **high-quality**, diverse examples often work. Quality and consistency matter more than volume. Hold out a validation set and an eval set that reflect real usage.

### 6. What is catastrophic forgetting and how do you reduce it?

After fine-tuning on a narrow dataset, the model loses general abilities. Reduce it with PEFT/LoRA, lower learning rates, fewer epochs, mixing in some general instruction data, and evaluating general benchmarks as well as your task.

### 7. SFT vs RLHF vs DPO?

**SFT:** learn from input → ideal output examples. **RLHF:** train a reward model on human preferences, then optimise the policy with RL – powerful but complex. **DPO:** directly optimise on (preferred, rejected) answer pairs with a simple loss – no reward model or RL loop; popular for practical preference tuning.

### 8. How do you evaluate a fine-tuned model?

Compare against the base model and a strong prompted API model on the same held-out eval set: task metrics, LLM-judge scores, format validity, latency and cost. Also run general sanity checks to detect forgetting and safety regressions.

### 9. What is knowledge distillation?

Training a smaller "student" model to imitate a larger "teacher" – often by generating teacher outputs on many inputs and fine-tuning the student on them. Gives much cheaper, faster inference for a specific task. Check the teacher's licence/terms allow it.

### 10. Why is vLLM fast?

**PagedAttention** stores the KV cache in small blocks like OS memory pages, so little memory is wasted and more requests fit on the GPU; **continuous batching** adds new requests as others finish; plus optimised kernels, prefix caching and support for quantization and speculative decoding.

### 11. What is continuous batching?

Instead of waiting for a whole batch to finish, the server inserts new requests into the running batch at every generation step as others complete. This keeps the GPU busy and greatly increases throughput compared with static batching.

### 12. What is speculative decoding?

A small, fast draft model (or extra prediction heads) proposes several next tokens; the large model verifies them in one forward pass and accepts the correct ones. Output matches what the large model would produce, but generation is faster.

### 13. How do you estimate GPU memory for serving a model?

Weights ≈ parameters × bytes per parameter: a 7B model is \~14 GB in FP16, \~7 GB in 8-bit, \~3.5–4 GB in 4-bit. Add the KV cache (grows with context length × concurrent requests × layers) and \~10–20% overhead. For training, add gradients and optimizer states (several times more).

### 14. Throughput vs latency – what's the trade-off?

Bigger batches increase total tokens/sec (throughput, lower cost per token) but each user may wait longer (latency). Chat apps prioritise time-to-first-token and per-user speed; offline jobs prioritise throughput. Tune batch size, max concurrency and hardware to your SLA.

### 15. What is FlashAttention?

An exact attention algorithm that is IO-aware: it computes attention in tiles inside fast on-chip GPU memory and avoids writing the large attention matrix to slower memory. Result: faster training/inference and much lower memory, enabling longer contexts.

### 16. How do you spot overfitting during fine-tuning?

Training loss keeps falling while validation loss rises; the model repeats training phrasing, gets worse on held-out evals or general tasks. Fix with fewer epochs, lower learning rate, more diverse data, early stopping and regularisation (e.g. LoRA dropout).
