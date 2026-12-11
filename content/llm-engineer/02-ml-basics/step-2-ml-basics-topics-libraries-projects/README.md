---
title: "Step 2 – ML basics: topics, libraries, projects"
created: 2026-12-11
updated: 2026-12-11
---

# Step 2 – ML basics (concepts, not heavy math)

> [!TIP]
> **Time:** \~1 month. **Goal:** understand *why* LLMs behave the way they do – tokens, embeddings, attention, sampling – so you can debug them instead of guessing.

## Topics to learn

- [ ] What ML is: training vs inference, train/test split, overfitting
- [ ] Supervised vs unsupervised learning, classification vs regression
- [ ] Neural networks at a high level: layers, weights, loss, gradient descent
- [ ] **Tokens and tokenization** – why cost and limits are counted in tokens
- [ ] **Embeddings** – text as vectors; cosine similarity
- [ ] **Transformers and attention** – the idea, not the proofs
- [ ] How LLMs are made: pre-training → instruction tuning → RLHF / preference tuning
- [ ] Context window, temperature, top-p, max tokens
- [ ] Why models hallucinate, and what reduces it (grounding, RAG, tools)
- [ ] Open vs closed models; model sizes and quantization (high level)

## Libraries

| Library | What it is for |
| --- | --- |
| `numpy` | Vectors and matrix maths (embeddings are just arrays) |
| `scikit-learn` | Classic ML models, metrics, train/test split |
| `tiktoken` | Count tokens the way OpenAI models do |
| `sentence-transformers` | Create embeddings locally, free |
| `transformers` (Hugging Face) | Load and run open models |
| `matplotlib` | Plot results |
| `Jupyter` | Notebook for experiments |
| `Ollama` (tool) | Run open models on your laptop |

## Mini-projects

- [ ] **Spam classifier:** TF-IDF + logistic regression in `scikit-learn`; report accuracy, precision, recall
- [ ] **Token & cost calculator:** paste text → tokens and estimated cost for 3 models (`tiktoken`)
- [ ] **Semantic search from scratch:** embed 100 sentences with `sentence-transformers`, search by cosine similarity in `numpy`
- [ ] **Embedding map:** plot embeddings in 2D (PCA) and see similar topics cluster
- [ ] **Local LLM:** run a small open model with Ollama; try temperature 0 vs 1 on the same prompt

## Resources

- 3Blue1Brown – "Neural networks" video series (incl. transformers / attention)
- Andrej Karpathy – "Intro to Large Language Models" talk and "Neural Networks: Zero to Hero"
- Jay Alammar – "The Illustrated Transformer"
- Hugging Face LLM course (free)

> [!NOTE]
> Done when: you can explain tokens, embeddings, attention and temperature to a colleague in plain words.
