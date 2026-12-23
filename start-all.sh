#!/usr/bin/env bash
# HARNESS: starts every LangGraph (TypeScript) + Angular server on its harness ports (QA-RULES §4: never 3000/8000).
#   8441 quickstart agent (agent/, LangGraph CLI, graph sample_agent; doc: 8123)
#   8442 page agents (agent/group-c, LangGraph CLI: frontend_tools, subagents)
#   8440 Copilot Runtime (frontend/server.ts; doc: 8200), /threads mount with CopilotKit Intelligence
#   4440 ng serve (doc: 4200)
#   4441 ng serve for frontend-headless/ (Headless UI page only: its verbatim code fails to compile with
#        today's packages, FINDINGS.md #14, so it runs apart and the other pages still build)
# Keys: agent/.env (OPENAI_API_KEY), frontend/.env.intelligence (CPK_INTELLIGENCE_API_KEY); see .env.example.
cd "$(dirname "$0")"
mkdir -p logs

(cd agent && npx @langchain/langgraph-cli dev --port 8441 --no-browser > ../logs/agent-8441.log 2>&1) &  # quickstart agent
(cd agent/group-c && npx @langchain/langgraph-cli dev --port 8442 --no-browser > ../../logs/agent-8442.log 2>&1) &  # page agents
echo "waiting for the agent server on :8441 ..."
for _ in $(seq 1 90); do
  curl -sf http://localhost:8441/ok > /dev/null 2>&1 && break
  sleep 2
done

(cd frontend && npx tsx server.ts > ../logs/runtime-8440.log 2>&1) &
(cd frontend && npm start > ../logs/angular-4440.log 2>&1) &
(cd frontend-headless && npm start > ../logs/angular-headless-4441.log 2>&1) &  # HARNESS: isolated Headless UI app
wait
