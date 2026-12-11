---
title: "Step 1 – Python and foundations: topics, libraries, projects"
created: 2026-12-11
updated: 2026-12-11
---

# Step 1 – Python and foundations

> [!TIP]
> **Time:** 1–2 months. **Goal:** write clean Python that calls APIs, handles data and ships as a small web service. Already a working developer? Skim this and move to Step 3.

## Topics to learn

- [ ] Python core: functions, classes, dataclasses, type hints, list/dict comprehensions
- [ ] Error handling and logging
- [ ] `async` / `await` – LLM calls are slow, so you will run many of them at once
- [ ] Environments and packages: `uv` (or `pip` + `venv`), `requirements.txt` / `pyproject.toml`
- [ ] HTTP and REST APIs: methods, status codes, JSON, auth headers
- [ ] Secrets: API keys in `.env`, never in Git
- [ ] Git and GitHub: branches, pull requests, resolving conflicts
- [ ] SQL basics: `SELECT`, `JOIN`, `GROUP BY`, indexes
- [ ] Linux shell and Docker basics

## Libraries

| Library | What it is for |
| --- | --- |
| `httpx` / `requests` | Call APIs (`httpx` also supports async) |
| `pydantic` | Define and validate data schemas – used everywhere in LLM apps |
| `python-dotenv` | Load API keys from `.env` |
| `pandas` | Load, clean and explore data |
| `FastAPI` + `uvicorn` | Turn your code into a web API |
| `Streamlit` / `Gradio` | Build a quick demo UI in pure Python |
| `pytest` | Write tests |
| `uv` | Fast package and environment manager |

## Mini-projects

- [ ] **API CLI:** command-line tool that calls a public API (GitHub or weather) with `httpx` and validates the response with `pydantic`
- [ ] **Async fetcher:** fetch 20 URLs at once with `asyncio` + `httpx`, compare time vs one-by-one
- [ ] **FastAPI service:** 2 endpoints (create + list notes) backed by SQLite, with `pytest` tests
- [ ] **Dockerise it:** write a `Dockerfile` and run the service in a container
- [ ] **Streamlit demo:** a UI on top of the FastAPI service

## Resources

- Official Python tutorial (docs.python.org)
- FastAPI official tutorial
- SQLBolt (interactive SQL lessons)
- Pydantic docs – "Models" and "Validators" pages

> [!NOTE]
> Done when: you can build, test and Dockerise a small FastAPI app without copying a tutorial.
