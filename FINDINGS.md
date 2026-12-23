# Findings: CopilotKit docs, LangGraph (TypeScript) + Angular

Open doc defects for https://docs.copilotkit.ai/angular/langgraph-typescript (Angular frontend, LangGraph TypeScript backend). Page statuses come from the team doc (2-shared/team-doc/team-testing-doc.docx, "Angular Guides ( LangGraph )"); LangGraph.js column; this file gives each ❌/⚠️ page's reason.
Stack: @copilotkit/angular 0.6.0, @copilotkit/runtime 1.90.2, @ag-ui/client 1.0.5, @angular/core 22.3.0; @langchain/langgraph 1.7, @copilotkit/sdk-js 1.90, @langchain/langgraph-cli 1.8 (agent/package.json); Node 26.7.0; Microsoft Windows 11. Docs snapshot 2026-12-23.

## Dev blockers

### [A2UI](https://docs.copilotkit.ai/angular/langgraph-typescript/generative-ui/a2ui) · [Open Generative UI](https://docs.copilotkit.ai/angular/langgraph-typescript/generative-ui/open-generative-ui)
**#3 The backend code is missing.**
- **Doc:** both pages show only Angular frontend code; no LangGraph agent that emits the A2UI / generative UI output.
- **Result:** nothing renders; the reader has to write the agent by guesswork.

### [Shared State](https://docs.copilotkit.ai/angular/langgraph-typescript/shared-state)
**#4 The agent does not read the shared state.**
- **Doc:** the page's frontend writes shared state for the agent.
- **Result:** the agent never reads the context, so the page's main feature does not work.

### [Pausing the Agent for Input](https://docs.copilotkit.ai/angular/langgraph-typescript/human-in-the-loop/useInterrupt) · [Headless Interrupts](https://docs.copilotkit.ai/angular/langgraph-typescript/human-in-the-loop/headless)
**#5 The backend interrupt code is missing.**
- **Doc:** the pages show the Angular interrupt UI but no graph that calls `interrupt(...)`.
- **Result:** no interrupt ever reaches the UI.

### [Headless UI](https://docs.copilotkit.ai/angular/langgraph-typescript/custom-look-and-feel/headless-ui) (new break)
**#7 The page's headless chat does not compile on today's packages.**
- **Doc:** `await this.copilotKit.core.runAgent({ agent });` with the quickstart's install.
- **Error:** `TS2739: Type 'AbstractAgent' is missing the following properties from type 'AbstractAgent': _threadId, _maxEnforcedEntries, maxEnforcedEntries`; `ng serve` never serves the app (`@copilotkit/angular` 0.6.0 pins `@ag-ui/client` 1.0.2, `@copilotkit/core` uses 1.0.5). Failed in 2 probes; the team doc had it ✅.

### [Agent Read-Only Context](https://docs.copilotkit.ai/angular/langgraph-typescript/shared-state/agent-readonly)
**#8 The agent does not read the read-only context.**
- **Doc:** the page publishes read-only context from the Angular app for the agent.
- **Result:** the agent never uses it (team doc, LangGraph.js column).

## Minor notes

- **#1** Quickstart (⚠️): the page never shows the Copilot Runtime file (`server.ts`); the harness writes it (LangGraphAgent on the quickstart's `sample_agent`, LangGraph CLI).
- **#2** Tool Call Rendering (⚠️): the Angular page is missing the backend `getWeather` tool; the React page's was used.
- **#6** WebMCP: the `tsx` blocks use `useFrontendTool` (React/Vue API; Angular uses `registerFrontendTool`); `searchOrders()` / `deleteOrder()` are never defined.
- Harness: the Angular pages show no agent, so `default` runs on the `frontend_tools` graph (agent/group-c, from the LangGraph TS docs), which receives frontend tools.
- MCP Apps: the team doc gives no status (N/A until the owner decides).
- The team doc also lists Readables, Configurable, Subgraphs and Guardrails (❌: React/Next.js or missing frontend). None of them is in the current Angular sidebar, so they are out of scope (QA-RULES §9).

## Build-only

- None logged.
