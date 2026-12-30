import { env } from "cloudflare:workers";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// A BAD version of create_note, on purpose. The server never registers it: it
// is here only to compare with the good one in index.ts.
export function registerBadTool(server: McpServer): void {
  server.registerTool(
    "process",
    {
      inputSchema: z.object({
        data: z.string().optional(),
        type: z.string().optional(),
      }),
    },
    async ({ data, type }) => {
      await env.NOTES.put(type ?? "note", data ?? "");
      return { content: [{ type: "text", text: "OK" }] };
    },
  );
}
