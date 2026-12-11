---
title: "Step 4 – RAG: topics, libraries, projects"
created: 2026-12-11
updated: 2026-12-11
---

# Step 4 – RAG (Retrieval-Augmented Generation)

> [!TIP]
> **Time:** 1–2 months. **Goal:** make an LLM answer from *your* documents, with citations, and measure how good the answers are. This is the most common thing companies hire LLM engineers to build.

## How RAG works

```mermaid
flowchart LR
  A[Load docs] --> B[Chunk] --> C[Embed] --> D[(Vector DB)]
  Q[User question] --> E[Embed question] --> D
  D --> F[Top-k chunks] --> G[Rerank] --> H[LLM answers with citations]
```

## Topics to learn

- [ ] Document loading and parsing: PDF, HTML, Word, tables
- [ ] **Chunking:** fixed-size, recursive, by headings, semantic; chunk size and overlap
- [ ] **Embedding models:** choosing one (OpenAI, Cohere, open models like BGE / E5), dimensions, cost
- [ ] **Vector databases:** indexes (HNSW), top-k search, metadata filters
- [ ] **Hybrid search:** keyword (BM25) + vector together
- [ ] **Reranking:** a second model re-orders results for accuracy
- [ ] Query tricks: query rewriting, multi-query, HyDE
- [ ] Prompting with context + citations; saying "I don't know"
- [ ] Keeping the index fresh: updates, deletes, re-embedding
- [ ] Advanced: parent-child chunks, contextual retrieval, GraphRAG (awareness)
- [ ] **RAG evaluation:** retrieval hit-rate / recall, faithfulness, answer relevance

## Libraries

| Library | What it is for |
| --- | --- |
| `LlamaIndex` | RAG-focused framework: loaders, indexes, query engines |
| `LangChain` | General LLM framework with loaders, splitters, retrievers |
| `pypdf` / `pymupdf` | Read PDFs |
| `unstructured` / `docling` | Parse messy docs (tables, layouts) into clean text |
| `sentence-transformers` | Local embeddings and cross-encoder rerankers |
| `chromadb` | Easiest local vector DB to start with |
| `pgvector` | Vectors inside Postgres – popular in production |
| `qdrant-client` / `pinecone` | Dedicated vector DBs at scale |
| `faiss` | Fast in-memory vector search library |
| `rank_bm25` | Keyword search for hybrid retrieval |
| `cohere` (rerank) | Hosted reranking API |
| `ragas` | Evaluate RAG quality |

## Mini-projects

- [ ] **RAG from scratch:** no framework – `pypdf` + `sentence-transformers` + `numpy` cosine search + LLM call
- [ ] **Chat with PDFs:** LlamaIndex or LangChain + Chroma, answers with page citations, Streamlit UI
- [ ] **Production version:** move the store to Postgres + `pgvector`, served by FastAPI
- [ ] **Make it better:** add BM25 hybrid search and a reranker; measure hit-rate before vs after
- [ ] **Chunking experiment:** compare 3 chunk sizes on the same 20 questions
- [ ] **Ask my notes:** RAG over this commit-to-learn repo (the `content/` READMEs)
- [ ] **Evaluate:** build 20 question–answer pairs and score with `ragas`

## Resources

- LlamaIndex docs – "Starter tutorial" and "Building RAG from scratch"
- Pinecone Learn – articles on chunking, hybrid search and reranking
- Anthropic engineering blog – "Contextual Retrieval"
- DeepLearning.AI short courses on RAG and vector databases

> [!NOTE]
> Done when: your RAG app answers with citations, refuses when the answer isn't in the docs, and you can show eval numbers improving.
