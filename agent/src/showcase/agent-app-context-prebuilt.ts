// Doc: agent-app-context ("Readables"), Prebuilt agent, TypeScript tab
// "Consume the data in your LangGraph agent" (agent-js/src/agent.ts), verbatim.
import { createAgent } from "langchain";
import { copilotkitMiddleware } from "@copilotkit/sdk-js/langgraph";

export const agenticChatGraph = createAgent({
  model: "openai:gpt-6-luna",
  tools: [],  // Backend tools go here
  middleware: [copilotkitMiddleware],
  systemPrompt: "You are a helpful assistant.",
});
