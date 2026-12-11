---
title: "Step 7 – Fine-tuning and open models: topics, libraries, projects"
created: 2026-12-11
updated: 2026-12-11
---

# Step 7 – Fine-tuning and open models (optional / senior)

> [!TIP]
> **Time:** 1–2 months, after you have shipped RAG and agents. **Goal:** know when to fine-tune, do it cheaply with LoRA, and serve open models yourself. Needed for senior, specialist and on-prem roles.

> [!IMPORTANT]
> Try in this order first: better prompt → RAG → tools → *then* fine-tune. Fine-tune for **style, format, or a narrow task at lower cost** – not to add new facts (use RAG for facts).

## Topics to learn

- [ ] When to fine-tune vs prompt vs RAG (cost, data needed, maintenance)
- [ ] Datasets: instruction / chat format, JSONL, cleaning, train/validation split, synthetic data
- [ ] **LoRA and QLoRA:** train small adapter layers instead of the whole model
- [ ] Preference tuning: DPO (what RLHF-style tuning looks like in practice)
- [ ] Hyperparameters that matter: learning rate, epochs, batch size, LoRA rank
- [ ] **Quantization:** 4-bit / 8-bit, GGUF format; quality vs memory trade-off
- [ ] GPU basics: VRAM limits, what fits on a free Colab / Kaggle GPU
- [ ] **Serving:** batching, throughput (tokens/sec), latency, OpenAI-compatible endpoints
- [ ] Choosing an open model family (Llama, Qwen, Mistral, Gemma) and reading licences
- [ ] Hosted fine-tuning APIs (OpenAI, Google, Together, Fireworks) as an easier route

## Libraries and tools

| Library | What it is for |
| --- | --- |
| `transformers` | Load, run and train open models |
| `datasets` | Load and prepare training data |
| `peft` | LoRA / QLoRA adapters |
| `trl` | Supervised fine-tuning (SFT) and DPO trainers |
| `unsloth` | Faster, lower-memory fine-tuning – great on free GPUs |
| `bitsandbytes` | 4-bit / 8-bit quantization during training |
| `accelerate` | Run training on one or many GPUs |
| `axolotl` | Config-file-driven fine-tuning |
| `vllm` | High-throughput serving with an OpenAI-compatible API |
| `Ollama` / `llama.cpp` | Run quantized (GGUF) models locally |
| `wandb` | Track training runs and loss curves |
| Google Colab / Kaggle | Free GPUs to practise on |

## Mini-projects

- [ ] **First LoRA:** fine-tune a small open model (1–3B) with Unsloth on Colab to answer in a fixed JSON format
- [ ] **Style tune:** train on \~500 examples of one writing style; compare base vs tuned with the Step 6 evals
- [ ] **Quantize and run:** export to GGUF, run it in Ollama on your laptop
- [ ] **Serve it:** host the model with vLLM; benchmark tokens/sec and latency at 1, 10 and 50 parallel users
- [ ] **Cost comparison:** tuned small model vs a big API model on the same task – quality and cost per 1,000 requests
- [ ] **Hosted fine-tune:** run the same dataset through a provider's fine-tuning API and compare

## Resources

- Hugging Face course and PEFT / TRL docs
- Unsloth docs and free Colab notebooks
- Sebastian Raschka – "Build a Large Language Model (From Scratch)" (book)
- vLLM docs – quickstart and benchmarking

> [!NOTE]
> Done when: you can explain *why* you fine-tuned, show eval numbers vs the base model, and serve the result behind an API.
