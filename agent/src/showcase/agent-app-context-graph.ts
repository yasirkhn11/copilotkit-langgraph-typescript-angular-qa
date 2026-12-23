// Doc: agent-app-context ("Readables"), Custom graph, TypeScript tabs, verbatim and in doc order.
// "Consume the data in your LangGraph agent" (agent-js/src/agent.ts):
import { SystemMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
// add the agent state definition from the previous step

// "Set up your agent state" (agent-js/src/agent.ts):
// ...
import { StateSchema } from "@langchain/langgraph";
import { CopilotKitStateSchema } from "@copilotkit/sdk-js/langgraph";
// ...
// ADDED: RunnableConfig is used by chat_node below but never imported on the page.
import type { RunnableConfig } from "@langchain/core/runnables";
// ADDED: the page shows only the node; the nodes and edges are the reader's own graph.
import { END, START, StateGraph } from "@langchain/langgraph";

export const AgentStateSchema = new StateSchema({
  // ... Your defined state properties
  ...CopilotKitStateSchema.fields,
});
export type AgentState = typeof AgentStateSchema.State;

async function chat_node(state: AgentState, config: RunnableConfig) {
  // Extract the colleagues from CopilotKit context
  const copilotKitContext = state.copilotkit.context
  const colleaguesContextItem = copilotKitContext.find(contextItem => contextItem.description === "The current user's colleagues")

  // The value is a JSON string, so parse it to read the fields
  const colleagues = colleaguesContextItem ? JSON.parse(colleaguesContextItem.value) : [];

  // Now each entry is an object, so colleague.name works
  const colleagueList = colleagues.map((c) => `${c.name} (${c.role})`).join(", ");

  // Provide the list of colleagues to the LLM
  const systemMessage = new SystemMessage({
    content: `
      You are a helpful assistant that can help emailing colleagues.
      The user's colleagues are: ${colleagueList}
    `,
  });

  const response = await new ChatOpenAI({ modelKwargs: { reasoning_effort: "none" }, model: "gpt-6-luna" }).invoke(
    [systemMessage, ...state.messages],
    config
  );

  return {
    ...state,
    messages: response,
  };
}

// ADDED: a one-node graph around the page's chat_node (the page assumes your own custom graph).
export const graph = new StateGraph(AgentStateSchema)
  .addNode("chat_node", chat_node)
  .addEdge(START, "chat_node")
  .addEdge("chat_node", END)
  .compile();
