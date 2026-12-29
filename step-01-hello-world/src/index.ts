import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";
import { formatTime, isValidTimezone, suggestTimezones } from "./time.ts";

// Builds a new server for one request. It must stay a function: one shared
// McpServer can't answer several requests at the same time.
function createServer(): McpServer {
  const server = new McpServer({ name: "learn-mcp-step-01", version: "1.0.0" });

  server.registerTool(
    "greet",
    {
      title: "Greet a person",
      description:
        "Return a friendly greeting for one person. Use it when the user asks to greet or welcome someone by name.",
      inputSchema: z.object({
        name: z.string().trim().min(1).max(100).describe("The name of the person to greet, for example Amina."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ name }) => ({
      content: [{ type: "text", text: `Hello, ${name}! Welcome to Stockroom.` }],
    }),
  );

  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Return the current date and time in one timezone. Use it for any question about what time or date it is now. If you don't know the user's region, ask for it before you answer.",
      inputSchema: z.object({
        timezone: z
          .string()
          .trim()
          .max(100)
          .optional()
          .describe("An IANA timezone name in Region/City form, for example Asia/Karachi. A city name alone, such as Lahore, is not valid."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ timezone }) => {
      const now = new Date();

      // The server runs in Cloudflare's data centres, so it can't know the
      // user's region. It says so, and the model asks the user.
      if (!timezone) {
        return {
          content: [
            {
              type: "text",
              text: `No timezone was given. The time in UTC is ${formatTime(now, "UTC")}, which may not be the user's local time. Ask the user for their region, then call get_time again with its IANA timezone.`,
            },
          ],
        };
      }

      // isError tells the model that the call failed, and the text tells it how
      // to correct the call by itself.
      if (!isValidTimezone(timezone)) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `"${timezone}" is not a valid IANA timezone. Use a Region/City name, such as ${suggestTimezones(timezone).join(", ")}. For a city that has no timezone of its own, use the one it belongs to, then call get_time again.`,
            },
          ],
        };
      }

      return {
        content: [{ type: "text", text: `The time in ${timezone} is ${formatTime(now, timezone)}.` }],
      };
    },
  );

  return server;
}

// Created once, when the Worker starts. It holds no data about any request.
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

export default {
  fetch(request, env, ctx) {
    return mcpHandler(request, env, ctx);
  },
} satisfies ExportedHandler;
