---
title: "Q&A 3 – RAG (22 questions)"
created: 2026-12-11
updated: 2026-12-11
---

# RAG – interview Q&A

> [!TIP]
> RAG is the most-asked topic. Always mention **how you evaluated it** – that is what separates strong candidates.

### 1. What is RAG and why use it?

Retrieval-Augmented Generation: retrieve relevant chunks from your own data at question time and put them in the prompt so the model answers from them. It gives up-to-date, private, citable answers without retraining, and reduces hallucinations.

### 2. RAG vs fine-tuning vs long context – when to use which?

- **RAG:** knowledge that changes, is large, private, or needs citations and access control.
- **Fine-tuning:** behaviour, style, format or a narrow task – not for adding facts.
- **Long context:** small, fixed document sets where you can just paste everything (simpler, but costlier per call and can miss details). They combine well: a fine-tuned model can still use RAG.

### 3. Walk through a RAG pipeline.

**Indexing:** load → parse/clean → chunk → embed → store vectors + metadata. **Query:** (optionally rewrite query) → embed → retrieve top-k (vector, keyword or hybrid) → rerank → build prompt with context + instructions → generate answer with citations → log and evaluate.

### 4. What chunking strategies do you know, and how do you pick chunk size?

Fixed-size tokens, recursive splitting on paragraphs/sentences, splitting by document structure (headings, sections, code functions), and semantic chunking (split where meaning changes). Typical sizes: 200–1,000 tokens. Small chunks = precise matches but less context; big chunks = more context but noisier. Pick by testing retrieval metrics on your own questions.

### 5. Why use chunk overlap?

So a sentence or idea cut at a boundary still appears whole in at least one chunk. Usually 10–20% overlap. Too much overlap wastes storage and returns duplicates.

### 6. How do you choose an embedding model?

Check the MTEB leaderboard for retrieval scores, then test on your own data. Consider language support (multilingual for Hindi/Telugu etc.), domain (code, legal, medical), max input length, vector dimensions (storage/speed), cost and whether you need to self-host. Re-embedding everything is needed if you switch models.

### 7. Why a vector database? How is it different from a normal DB?

It stores vectors and does fast **approximate nearest-neighbour** search over millions of them, plus metadata filters. Normal DBs do exact matches and ranges. Postgres with `pgvector` gives both in one place, which many teams prefer.

### 8. What is HNSW?

Hierarchical Navigable Small World – a graph-based ANN index. Search hops through layers of a graph from coarse to fine to find near neighbours quickly. Parameters (M, ef_construction, ef_search) trade recall against speed and memory. Other indexes: IVF, PQ (compressed).

### 9. What is hybrid search and why use it?

Combining keyword search (BM25) with vector search. Keywords catch exact terms – IDs, product codes, names, acronyms – that embeddings miss; vectors catch meaning and synonyms. Results are merged, commonly with **Reciprocal Rank Fusion (RRF)**. It's usually a clear quality win.

### 10. What is reranking?

After retrieving e.g. the top 50 candidates cheaply, a **cross-encoder** reranker scores each (query, chunk) pair together and reorders them; you keep the top 3–10. More accurate than the first-stage retrieval, but slower, so it only runs on a small set.

### 11. Bi-encoder vs cross-encoder?

A **bi-encoder** embeds query and documents separately – document vectors can be precomputed, so it's fast at scale (used for retrieval). A **cross-encoder** reads query and document together – more accurate but must run per pair (used for reranking).

### 12. What query transformation techniques do you know?

Query rewriting (clean up or expand the question), multi-query (generate several phrasings and merge results), HyDE (generate a hypothetical answer and embed that), step-back questions, and decomposing a complex question into sub-questions. Also using chat history to turn follow-ups like "what about the second one?" into standalone queries.

### 13. How do you evaluate a RAG system?

Separately evaluate **retrieval** – hit rate, recall@k, MRR, nDCG on a labelled question set – and **generation** – faithfulness (is the answer supported by context?), answer relevance, correctness vs a reference. Use a golden dataset of real questions, tools like Ragas or DeepEval, LLM-as-judge checked against human labels, and track scores over time.

### 14. Your RAG app gives wrong answers. How do you debug it?

Open the trace. First check retrieval: was the right chunk in the top-k? If not, fix parsing, chunking, embeddings, add hybrid search or reranking, or metadata filters. If the right chunk was there, fix generation: prompt, chunk order, too much noise, model choice. Add the failing case to the eval set so it never regresses.

### 15. How do you handle PDFs with tables, images and complex layouts?

Use layout-aware parsers (docling, unstructured, PyMuPDF), convert tables to Markdown or HTML, keep headings as metadata, OCR scanned pages, and use multimodal models to describe charts and images (or embed images directly with multimodal embeddings).

### 16. How do you enforce access control in RAG?

Store permission metadata (user, group, tenant) on every chunk and **filter at query time** based on the logged-in user. Never rely on the LLM to hide information it was given – if a user isn't allowed to see a chunk, it must not reach the prompt.

### 17. How do you keep the index up to date?

Track document IDs and content hashes; re-embed only changed docs; delete chunks of removed docs; trigger updates via webhooks or scheduled jobs; keep a version/timestamp in metadata so stale content can be filtered or flagged.

### 18. What is the "lost in the middle" problem?

Models pay most attention to the start and end of long contexts and may ignore information in the middle. Mitigate by sending fewer, better chunks (reranking), placing the most relevant ones first, and summarising or compressing context.

### 19. What is parent-child (small-to-big) retrieval?

Embed small chunks for precise matching, but when one matches, send its larger parent section to the LLM for full context. Gives precision in search and completeness in answers.

### 20. What is contextual retrieval?

Before embedding, prepend a short, LLM-generated description of where each chunk sits in its document (e.g. "From the 2025 leave policy, section on maternity leave"). Chunks become less ambiguous, which improves retrieval – especially combined with BM25 and reranking.

### 21. What are GraphRAG and agentic RAG?

**GraphRAG** builds a knowledge graph of entities and relationships (and community summaries) to answer broad questions that span many documents – powerful but costly to build. **Agentic RAG** lets an agent decide whether, where and how many times to retrieve, use multiple sources and tools, and check its own answer.

### 22. How do you make RAG answers trustworthy for users?

Show citations that link to the source passage, answer only from retrieved context, say "I don't know" when context is missing, show freshness dates, log feedback (thumbs up/down) and feed bad cases into the eval set.
