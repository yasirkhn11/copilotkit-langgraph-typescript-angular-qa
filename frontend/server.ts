/**
 * ADDED: Copilot Runtime for this harness (the Angular quickstart never shows one for LangGraph:
 * its runtime callout links a guide whose only server is a Next.js route; FINDINGS.md #1).
 * Shape: the Node listener from @copilotkit/runtime/v2/node (standalone Angular quickstart), with
 * LangGraphAgents on the LangGraph CLI servers in ../agent (sample_agent on 8441, page graphs on 8442).
 * Ports: runtime 8440 (doc: 8200), agents 8441 / 8442 (doc: 8123).
 * `support` resolves to the same agent so doc snippets with agentId="support" run verbatim.
 */
// quickstart : copilot runtime
import { createServer } from "node:http";
import { CopilotKitIntelligence, CopilotRuntime, InMemoryAgentRunner } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";
import { LangGraphAgent } from "@copilotkit/runtime/langgraph"; // ADDED: LangGraph CLI agents (agent/)
import { authApp } from "./auth-runtime"; // CHANGED: Authentication guide hook, served under /auth
import { createTranscriptionService } from "./lib/transcription-service"; // CHANGED: doc path src/lib/transcription-service.ts (generic /voice page); kept outside the Angular src tree

// HARNESS: the Angular quickstart shows no LangGraph agent wiring (its server.ts is never shown, FINDINGS.md #1).
// The quickstart agent is the LangGraph CLI graph sample_agent (agent/, 8441); pages that show no agent of their
// own run on the frontend_tools graph (agent/group-c, 8442), which receives frontend tools. Doc port: 8123.
const QUICKSTART_URL = process.env["LANGGRAPH_DEPLOYMENT_URL"] ?? "http://localhost:8441";
const LANGGRAPH_URL = process.env["PAGES_DEPLOYMENT_URL"] ?? "http://localhost:8442";
const agentUrl = `${QUICKSTART_URL} (sample_agent)`;
const quickstartAgent = () => new LangGraphAgent({ deploymentUrl: QUICKSTART_URL, graphId: "sample_agent" });
const guideAgent = () => new LangGraphAgent({ deploymentUrl: LANGGRAPH_URL, graphId: "frontend_tools" });

// quickstart : copilot runtime start
const runtime = new CopilotRuntime({
  agents: {
    // quickstart : connect selected agent backend
    default: guideAgent(), // HARNESS: see guideAgent above (doc: the selected agent backend)
    // chat ui : support agent
    support: guideAgent(), // HARNESS
    // CHANGED: the Headless Interrupts page injects "ticketing", which no page registers or shows; no
    // page gives an agent that interrupts, so it gets the guide agent (FINDINGS.md).
    ticketing: guideAgent(), // HARNESS
    // CHANGED: Sub-agents page graph (agent/src/showcase/subagents.ts, the page's subagents.ts; LangGraph CLI on 8442).
    subagents: new LangGraphAgent({ deploymentUrl: LANGGRAPH_URL, graphId: "subagents" }),
  },
  // a2ui : enable a2ui middleware start
  a2ui: {},
  // a2ui : enable a2ui middleware end
});
// quickstart : copilot runtime end

const port = Number(process.env["PORT"] ?? 8440); // CHANGED: runtime port 8440 (doc uses 8200; harness port)

// quickstart : create copilot node listener start
const copilotListener = createCopilotNodeListener({
  runtime,
  basePath: "/api/copilotkit",
  cors: true,
});
// CHANGED: threads pages (Threads Drawer, Headless Threads) need CopilotKit Intelligence; neither page
// says where its key goes. Mounted under /threads only when CPK_INTELLIGENCE_API_KEY is set (QA-RULES 9a).
try { process.loadEnvFile(".env.intelligence"); } catch {} // CHANGED: local key file (gitignored); CI passes the env var
const threadsListener = process.env["CPK_INTELLIGENCE_API_KEY"]
  ? createCopilotNodeListener({
      runtime: new CopilotRuntime({
        agents: { default: quickstartAgent(), support: quickstartAgent() },
        intelligence: new CopilotKitIntelligence({ apiKey: process.env["CPK_INTELLIGENCE_API_KEY"]! }),
        identifyUser: async () => ({ id: "lgt-angular-qa-user", name: "LGT Angular QA" }), // CHANGED: no auth here
      }),
      basePath: "/api/copilotkit",
      cors: true,
    })
  : null;
if (!threadsListener) console.warn("CPK_INTELLIGENCE_API_KEY not set: /threads runtime not mounted");

// CHANGED: Voice page backend, from the generic /voice page's Backend section (its only server is a
// Next.js route `app/api/copilotkit-voice/[[...slug]]/route.ts`; ported to this Node listener under /voice).
// The doc's `createBuiltInAgent()` demo helper is replaced by the quickstart agent ("replace them with your own agent").
try { process.loadEnvFile("../agent/.env"); } catch {} // CHANGED: OpenAI key lives in agent/.env
process.env["OPENAI_TRANSCRIPTION_API_KEY"] ??= process.env["OPENAI_API_KEY"]; // CHANGED: doc's key name, same OpenAI key
const voiceRuntime = new CopilotRuntime({
  agents: { default: quickstartAgent() },
  runner: new InMemoryAgentRunner(),
  transcriptionService: createTranscriptionService(),
});
const voiceListener = createCopilotNodeListener({
  runtime: voiceRuntime,
  basePath: "/api/copilotkit-voice",
  cors: true,
});

// CHANGED: /auth/* goes to the Authentication guide's hooked runtime (auth-runtime.ts).
createServer((req, res) => {
  if (threadsListener && req.url?.startsWith("/threads/")) {
    req.url = req.url.slice("/threads".length);
    threadsListener(req, res);
    return;
  }
  if (req.url?.startsWith("/voice/")) {
    req.url = req.url.slice("/voice".length);
    voiceListener(req, res);
    return;
  }
  if (req.url?.startsWith("/auth/")) {
    req.url = req.url.slice("/auth".length);
    authApp(req, res);
    return;
  }
  copilotListener(req, res);
}).listen(port, () => {
  console.log(
    `Copilot Runtime listening at http://localhost:${port}/api/copilotkit`,
  );
  console.log(`LangGraph agent: ${agentUrl}`);
});
// quickstart : create copilot node listener end
