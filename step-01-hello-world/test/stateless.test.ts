import { exports } from "cloudflare:workers";
import { expect, it } from "vitest";

// Sends one tools/call request to the Worker, as an MCP client would, and
// returns the text of the reply.
async function greet(name: string): Promise<string> {
  const response = await exports.default.fetch("https://example.com/mcp", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": "2025-11-25",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: { name: "greet", arguments: { name } },
    }),
  });
  return await response.text();
}

// The first call also has to load the server's code, which can take a few
// seconds, so this test gets 30 seconds instead of Vitest's usual 5.
it("gives each of 20 calls at once its own name", async () => {
  const names = Array.from({ length: 20 }, (_, index) => `Person-${index + 1}.`);

  // Promise.all starts all 20 calls before it waits for any of them.
  const replies = await Promise.all(names.map((name) => greet(name)));

  replies.forEach((reply, index) => {
    expect(reply).toContain(`Hello, ${names[index]}!`);
  });
}, 30_000);
