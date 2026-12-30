import { env } from "cloudflare:workers";
import { type CallToolResult, McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";
import { createNote, deleteNote, getNote, listNotes, noteInput, noteOutput, noteSummary } from "./notes.ts";

const noteId = z.object({
  id: z.string().trim().min(1).max(100).describe("The note's id, exactly as list_notes or create_note returned it."),
});

// isError tells the model that the call failed, and the text tells it how to
// recover. It names list_notes rather than showing an example id, because a
// model that sees the format may make up an id that fits it.
function noteNotFound(id: string): CallToolResult {
  return {
    isError: true,
    content: [
      {
        type: "text",
        text: `No note has the id "${id}". Don't guess an id. Call list_notes, find the note by its customer, and try again with the id it shows. A note saved in the last minute may not be visible yet.`,
      },
    ],
  };
}

// Builds a new server for one request. It must stay a function: one shared
// McpServer can't answer several requests at the same time.
function createServer(): McpServer {
  const server = new McpServer({ name: "learn-mcp-step-02", version: "1.0.0" });

  server.registerTool(
    "list_notes",
    {
      title: "List notes",
      description:
        "List the sales rep's customer notes saved in Stockroom, newest first, with each note's id, customer and first words. Use it when the user asks what a customer said or wanted, what was written about a customer, or which customers have notes. To read one note in full, take its id from this list and call get_note.",
      inputSchema: z.object({
        cursor: z
          .string()
          .max(1000)
          .optional()
          .describe("Leave it out for the first page. To get the next page, pass the cursor that the last call returned."),
      }),
      outputSchema: z.object({
        notes: z.array(noteSummary),
        nextCursor: z.string().optional().describe("Present only when there are more notes. Pass it as cursor to get them."),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ cursor }) => {
      const { notes, nextCursor } = await listNotes(env.NOTES, cursor);

      const lines = notes.map((note) => `${note.id} | ${note.createdAt.slice(0, 10)} | ${note.customer} | ${note.preview}`);
      if (nextCursor) lines.push(`There are more notes. Call list_notes again with cursor ${nextCursor}`);
      // structuredContent is for programs, such as a widget. The text says the
      // same for apps that show only text.
      return {
        structuredContent: { notes, nextCursor },
        content: [{ type: "text", text: lines.join("\n") || "There are no notes yet." }],
      };
    },
  );

  server.registerTool(
    "get_note",
    {
      title: "Read one note",
      description:
        "Read one saved note in full. Use it when you have the note's id and the user wants its whole text. If you only know the customer's name, call list_notes first to find the id.",
      inputSchema: noteId,
      outputSchema: noteOutput,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ id }) => {
      const note = await getNote(env.NOTES, id);
      if (!note) return noteNotFound(id);

      return {
        structuredContent: note,
        content: [{ type: "text", text: `${note.customer} (${note.createdAt.slice(0, 10)}): ${note.text}` }],
      };
    },
  );

  server.registerTool(
    "create_note",
    {
      title: "Save a new note",
      description:
        "Save a note about a customer in Stockroom, where the company keeps its customer notes. Use it whenever the user asks to save, write down or remember something about a customer: a call, a visit, a request or a complaint. Use it instead of your own memory, because Stockroom can't see what is saved there. It always adds a note and can't change one that is already saved.",
      inputSchema: noteInput,
      outputSchema: noteOutput,
      // Without destructiveHint: false, a host must assume that a tool which
      // writes can also overwrite. This one only adds. A repeated call saves a
      // second note, so it isn't idempotent.
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    },
    async (input) => {
      const note = await createNote(env.NOTES, input);
      return {
        structuredContent: note,
        content: [{ type: "text", text: `Saved a note about ${note.customer} with id ${note.id}.` }],
      };
    },
  );

  server.registerTool(
    "delete_note",
    {
      title: "Delete one note",
      description:
        "Delete one saved note for good. It can't be undone. Use it only when the user asks to delete or remove a note, never to correct one. If you don't have the note's id, call list_notes first.",
      inputSchema: noteId,
      outputSchema: z.object({ deletedId: z.string(), customer: z.string() }),
      // Deleting the same note twice changes nothing more, so it's idempotent.
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ id }) => {
      const note = await deleteNote(env.NOTES, id);
      if (!note) return noteNotFound(id);

      // Naming the customer lets the user notice if the wrong note was deleted.
      return {
        structuredContent: { deletedId: id, customer: note.customer },
        content: [{ type: "text", text: `Deleted the note about ${note.customer} with id ${id}.` }],
      };
    },
  );

  return server;
}

// Created once, when the Worker starts. It holds no notes: they live in KV,
// where every copy of the Worker can read them.
const mcpHandler = createMcpHandler(createServer, { route: "/mcp" });

export default {
  fetch(request, env, ctx) {
    return mcpHandler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
