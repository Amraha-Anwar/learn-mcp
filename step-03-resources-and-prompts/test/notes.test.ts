import { exports } from "cloudflare:workers";
import { expect, it } from "vitest";

// Sends one request as an MCP client would, and returns the raw text of the reply.
async function send(method: string, params: Record<string, unknown>): Promise<string> {
  const response = await exports.default.fetch("https://example.com/mcp", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      "mcp-protocol-version": "2025-11-25",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return await response.text();
}

function callTool(name: string, args: Record<string, unknown>): Promise<string> {
  return send("tools/call", { name, arguments: args });
}

async function saveNote(customer: string, text: string, tag = "other"): Promise<string> {
  const reply = await callTool("create_note", { customer, text, tag });
  const id = reply.match(/with id ([\w-]+)/)?.[1];
  if (!id) throw new Error(`create_note returned no id: ${reply}`);
  return id;
}

// The first call also has to load the server's code, so each test gets 30
// seconds instead of Vitest's usual 5.
const TIMEOUT = 30_000;

it("saves a note, finds it in the list and reads it in full", async () => {
  const text = "Called Ali, wants a price list on Friday. He also asked whether we deliver to Hyderabad on Mondays.";
  const id = await saveNote("Karachi Foods", text);

  const list = await callTool("list_notes", {});
  expect(list).toContain(id);
  expect(list).toContain("Karachi Foods");
  expect(list).not.toContain("Hyderabad"); // only the first words

  expect(await callTool("get_note", { id })).toContain(text);
}, TIMEOUT);

it.each(["get_note", "delete_note"])("%s tells the model how to recover from an unknown id", async (tool) => {
  const reply = await callTool(tool, { id: "no-such-note" });
  expect(reply).toContain('"isError":true');
  expect(reply).toContain("Call list_notes");
}, TIMEOUT);

it("returns structured content beside the text", async () => {
  const id = await saveNote("Quetta Mart", "Wants a call on Monday.");
  for (const [tool, args] of [["list_notes", {}], ["get_note", { id }]] as const) {
    const reply = await callTool(tool, args);
    expect(reply).toContain('"structuredContent":');
    expect(reply).toContain(`"id":"${id}"`);
  }
}, TIMEOUT);

it("labels each tool with the right hints", async () => {
  const reply = await send("tools/list", {});
  const json = reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1);
  const { result } = JSON.parse(json) as { result: { tools: { name: string; annotations: object }[] } };
  const hints = Object.fromEntries(result.tools.map((tool) => [tool.name, tool.annotations]));

  expect(hints.list_notes).toMatchObject({ readOnlyHint: true });
  expect(hints.get_note).toMatchObject({ readOnlyHint: true });
  expect(hints.create_note).toMatchObject({ readOnlyHint: false, destructiveHint: false });
  expect(hints.delete_note).toMatchObject({ readOnlyHint: false, destructiveHint: true });
}, TIMEOUT);

it("lists the newest note first", async () => {
  const older = await saveNote("Older Traders", "First visit.");
  await new Promise((resolve) => setTimeout(resolve, 5));
  const newer = await saveNote("Newer Traders", "Second visit.");

  const list = await callTool("list_notes", {});
  expect(list.indexOf(newer)).toBeLessThan(list.indexOf(older));
}, TIMEOUT);

it("deletes a note", async () => {
  const id = await saveNote("Lahore Traders", "Two boxes arrived broken.");
  expect(await callTool("delete_note", { id })).toContain("Deleted the note about Lahore Traders");
  expect(await callTool("list_notes", {})).not.toContain(id);
}, TIMEOUT);

it.each([
  ["no customer", { text: "Wants a price list.", tag: "request" }],
  ["an empty text", { customer: "Karachi Foods", text: "  ", tag: "other" }],
  ["a text over the limit", { customer: "Karachi Foods", text: "x".repeat(1001), tag: "other" }],
  ["a tag that is not in the list", { customer: "Karachi Foods", text: "Two boxes broke.", tag: "complaints" }],
  ["no tag", { customer: "Karachi Foods", text: "Two boxes broke." }],
])("refuses a note with %s", async (_, args) => {
  expect(await callTool("create_note", args)).not.toContain("Saved a note");
}, TIMEOUT);

it("keeps 20 notes saved at the same time apart", async () => {
  const names = Array.from({ length: 20 }, (_, index) => `Shop-${index + 1}.`);

  // Promise.all starts all 20 calls before it waits for any of them.
  const ids = await Promise.all(names.map((name) => saveNote(name, `Note for ${name}`)));

  expect(new Set(ids).size).toBe(20);
  const notes = await Promise.all(ids.map((id) => callTool("get_note", { id })));
  notes.forEach((note, index) => expect(note).toContain(`Note for ${names[index]}`));
}, TIMEOUT);

it("lists a note as a resource, by customer and first words, and reads it back", async () => {
  const id = await saveNote("Multan Stores", "Asked for 40 cartons of tea.");

  const list = await send("resources/list", {});
  expect(list).toContain(`"uri":"note://${id}"`);
  expect(list).toContain("Multan Stores: Asked for 40 cartons of tea.");

  // The app may pass on only the content, so it must name the customer and id too.
  const note = await send("resources/read", { uri: `note://${id}` });
  expect(note).toMatch(/"text":"Multan Stores \(\d{4}-\d{2}-\d{2}, other, id [\w-]+\): Asked for 40 cartons of tea\."/);
  expect(note).toContain(`id ${id})`);
}, TIMEOUT);

it("answers with an error for a note that was deleted", async () => {
  const id = await saveNote("Sialkot Sports", "Wants a refund.");
  await callTool("delete_note", { id });

  expect(await send("resources/list", {})).not.toContain(id);
  const reply = await send("resources/read", { uri: `note://${id}` });
  expect(reply).toContain('"error":');
  expect(reply).toContain("It may have been deleted");
}, TIMEOUT);

it("lists only the notes with the tag that was asked for", async () => {
  const complaint = await saveNote("Lahore Traders", "Two boxes arrived broken.", "complaint");
  const request = await saveNote("Karachi Foods", "Wants a price list on Friday.", "request");

  const list = await callTool("list_notes", { tag: "complaint" });
  expect(list).toContain(complaint);
  expect(list).not.toContain(request);
}, TIMEOUT);

it("offers summarize_notes, with or without a tag", async () => {
  expect(await send("prompts/list", {})).toContain('"name":"summarize_notes"');

  const getPrompt = (args: object) => send("prompts/get", { name: "summarize_notes", arguments: args });
  expect(await getPrompt({ tag: "complaint" })).toContain('Call list_notes with tag \\"complaint');
  for (const args of [{}, { tag: "" }]) expect(await getPrompt(args)).toContain("Call list_notes. ");
  expect(await getPrompt({ tag: "complaints" })).toContain('"error":');
}, TIMEOUT);
