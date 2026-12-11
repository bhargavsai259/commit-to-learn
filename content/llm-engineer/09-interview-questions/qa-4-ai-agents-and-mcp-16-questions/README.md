---
title: "Q&A 4 – AI agents and MCP (16 questions)"
created: 2026-12-11
updated: 2026-12-11
---

# AI agents and MCP – interview Q&A

### 1. What is an AI agent?

An LLM running in a loop: it looks at the goal and current state, decides the next action (usually a tool call), observes the result, and repeats until the task is done or a limit is hit. The model chooses the path rather than following fixed code.

### 2. Workflow vs agent – when would you use each?

A **workflow** is a fixed sequence you code (prompt chaining, routing, parallel calls) – predictable, cheap, easy to test. An **agent** decides its own steps – flexible for open-ended tasks but slower, costlier and harder to debug. Start with a workflow; use an agent only when the steps genuinely can't be known in advance.

### 3. Explain the ReAct pattern.

**Re**ason + **Act**: the model alternates between a thought ("I need the order status"), an action (call `get_order`), and an observation (the tool result), then thinks again. This interleaving grounds reasoning in real data and is the basis of most agent loops.

### 4. How do you design good tools for an agent?

Clear, specific names and descriptions (they're prompts); small, typed input schemas with enums where possible; return concise, relevant output (not huge JSON); return helpful error messages the model can act on; make tools idempotent and safe; prefer a few well-designed tools over many overlapping ones.

### 5. How do you stop agents from looping forever or overspending?

Max step / iteration limits, timeouts, token and cost budgets per task, detecting repeated identical actions, a "give up and report" path, and monitoring with alerts. For long tasks, checkpoint progress so you can resume instead of restarting.

### 6. What kinds of memory can an agent have?

**Short-term:** the current conversation/context window. **Working memory:** a scratchpad, todo list or state object. **Long-term:** facts or past interactions stored in a DB or vector store and retrieved when relevant. **Procedural:** learned instructions or skills. Long contexts are managed by summarising or compacting old turns.

### 7. When are multi-agent systems useful, and what are the downsides?

Useful when tasks split cleanly into specialised roles or can run in parallel (e.g. several researchers + one writer), or to keep each agent's context small and focused. Downsides: more tokens and cost, coordination failures, harder debugging and evaluation. Many problems are solved better by one agent with good tools.

### 8. What is MCP (Model Context Protocol)?

An open protocol, introduced by Anthropic in late 2024 and now widely adopted, that standardises how AI applications connect to tools and data. An **MCP server** exposes tools, resources and prompts; an **MCP client** (inside an app like Claude, an IDE or your agent) discovers and calls them. Like "USB-C for AI tools" – build an integration once, use it in many apps. Transports: stdio (local) and streamable HTTP (remote).

### 9. MCP vs function calling – what's the difference?

**Function calling** is the model's ability to output a structured tool call. **MCP** is a protocol for packaging, discovering and running those tools across applications. Under the hood, an MCP client still turns MCP tools into function definitions for the model.

### 10. Where do you put a human in the loop?

Before irreversible or risky actions: sending emails/messages, payments, deleting data, deploying, pushing code, changing permissions. Also when confidence is low or the agent is stuck. Frameworks like LangGraph support pausing (interrupts) and resuming after approval.

### 11. How do you evaluate an agent?

Task success rate on a fixed set of scenarios (ideally in a sandbox), plus **trajectory** checks: did it call the right tools with the right arguments, how many steps, cost and latency, errors and recoveries. Use traces to review failures; LLM-as-judge can grade final outputs and plans.

### 12. What are the main security risks with agents?

Prompt injection through tool results (web pages, emails, files), over-privileged tools ("excessive agency"), data exfiltration, running untrusted code, leaked secrets. Mitigate with least-privilege tools, allow-lists, sandboxes for code, human approval for sensitive actions, output validation and audit logs.

### 13. Explain the core concepts of LangGraph.

**State** (a typed object passed between steps), **nodes** (functions or LLM calls that update state), **edges** and **conditional edges** (what runs next), a **checkpointer** (saves state so runs can pause, resume, or time-travel), and **interrupts** for human-in-the-loop. Good for controllable, stateful agents.

### 14. What planning strategies do agents use?

ReAct (plan one step at a time), plan-and-execute (make a full plan, then run steps, re-plan if needed), reflection / self-critique (review and fix own output), and tree search over multiple candidate paths for hard problems.

### 15. How should an agent handle tool errors?

Return a clear error message to the model ("Customer ID not found; IDs look like C-12345") so it can correct itself; retry transient failures automatically in code; cap retries; fall back to another tool or ask the user; log everything for debugging.

### 16. How do you manage context in long-running agents?

Summarise or compact older steps, store notes and intermediate results in files or a scratchpad instead of the prompt, retrieve only what's needed, and delegate sub-tasks to sub-agents that start with a fresh, focused context and return a short summary.
