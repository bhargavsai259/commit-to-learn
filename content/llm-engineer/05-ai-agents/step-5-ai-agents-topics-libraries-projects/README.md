---
title: "Step 5 – AI agents: topics, libraries, projects"
created: 2026-12-11
updated: 2026-12-11
---

# Step 5 – AI agents (agentic AI)

> [!TIP]
> **Time:** 1–2 months. **Goal:** build systems where the LLM decides which tools to call, in what order, until a task is done – safely and within budget. The fastest-growing area of LLM work.

## The agent loop

```mermaid
flowchart LR
  T[Task] --> P[LLM thinks / plans] --> A[Calls a tool] --> O[Observes result] --> P
  P --> D[Done: final answer]
```

## Topics to learn

- [ ] Agent loop: think → act → observe (ReAct pattern)
- [ ] **Tool design:** clear names, descriptions, input schemas, useful error messages
- [ ] Workflows vs agents: fixed chains (prompt chaining, routing, parallel) vs open-ended loops
- [ ] **Memory:** short-term (conversation), long-term (vector store, summaries)
- [ ] Planning and reflection: plan-then-execute, self-critique
- [ ] **Multi-agent patterns:** router, supervisor + workers, planner / coder / reviewer
- [ ] **MCP (Model Context Protocol):** build MCP servers that expose tools/data; connect clients
- [ ] Human-in-the-loop: approval steps before risky actions
- [ ] Guardrails: max steps, timeouts, cost limits, allow-listed actions
- [ ] State and durability: checkpoints, resuming long tasks
- [ ] Browser / computer-use agents and code-executing agents (sandboxing)
- [ ] Security: prompt injection through tool results, least-privilege tools

## Libraries

| Library | What it is for |
| --- | --- |
| `langgraph` | Graph-based agents with state, checkpoints, human-in-the-loop (very common in jobs) |
| `openai-agents` (OpenAI Agents SDK) | Lightweight agents, handoffs, guardrails |
| `claude-agent-sdk` | Build agents on the same harness as Claude Code |
| `pydantic-ai` | Type-safe agents built on Pydantic |
| `crewai` | Role-based multi-agent teams |
| `smolagents` (Hugging Face) | Simple code-writing agents with open models |
| `mcp` (Python SDK) / `FastMCP` | Build MCP servers and clients |
| `playwright` | Browser automation tool for agents |
| `tavily-python` / search APIs | Web search tool for research agents |
| `e2b` | Sandboxed code execution for agents |

## Mini-projects

- [ ] **Agent from scratch:** a ReAct loop in plain Python with 3 tools (calculator, web search, file read) – no framework
- [ ] **MCP server:** expose a SQL database (or this notes repo) as MCP tools; use it from Claude Desktop or another MCP client
- [ ] **Research agent (LangGraph):** search → read → summarise → report, with a human approval node
- [ ] **Dev agent:** reads a GitHub issue, proposes a code change, opens a draft PR (with approval before pushing)
- [ ] **Multi-agent:** planner + coder + reviewer working on a small coding task
- [ ] **Agent safety test:** add max-steps, cost cap and an injection test where a tool result contains malicious instructions

## Resources

- Anthropic engineering blog – "Building effective agents"
- LangGraph docs and LangChain Academy (free course)
- Model Context Protocol docs (modelcontextprotocol.io)
- OpenAI Agents SDK docs
- Hugging Face Agents course (free)

> [!WARNING]
> Start with the simplest thing that works. Many "agents" in production are fixed workflows with one or two LLM decisions – cheaper, faster and easier to debug.

> [!NOTE]
> Done when: you have an agent that uses real tools, stops safely, asks for approval on risky actions and can be traced step by step.
