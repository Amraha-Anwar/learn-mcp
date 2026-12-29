import { exports } from "cloudflare:workers";
import { expect, it } from "vitest";

// Calls get_time as an MCP client would, and returns the text of the reply.
async function getTime(args: { timezone?: string }): Promise<string> {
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
      params: { name: "get_time", arguments: args },
    }),
  });
  return await response.text();
}

// The first call also has to load the server's code, so each test gets 30
// seconds instead of Vitest's usual 5.
const TIMEOUT = 30_000;

it("returns the time in a valid timezone", async () => {
  const reply = await getTime({ timezone: "Asia/Karachi" });
  expect(reply).toContain("The time in Asia/Karachi is");
  expect(reply).toContain("GMT+5");
  expect(reply).not.toContain('"isError":true');
}, TIMEOUT);

it("gives UTC and asks for the region when no timezone is sent", async () => {
  const reply = await getTime({});
  expect(reply).toContain("The time in UTC is");
  expect(reply).toContain("Ask the user for their region");
}, TIMEOUT);

it("returns an error with examples when the timezone is wrong", async () => {
  const reply = await getTime({ timezone: "Lahore" });
  expect(reply).toContain('"isError":true');
  expect(reply).toContain("Asia/Karachi");
}, TIMEOUT);

it.each([
  ["Kolkata", "Asia/Kolkata"],
  ["new york", "America/New_York"],
])("suggests the right name for %s", async (city, expected) => {
  const reply = await getTime({ timezone: city });
  expect(reply).toContain('"isError":true');
  expect(reply).toContain(expected);
}, TIMEOUT);
