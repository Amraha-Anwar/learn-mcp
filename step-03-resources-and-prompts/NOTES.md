# Step 03 notes: Resources and Prompts

Live server: https://learn-mcp-step-03.amrahaanwar.workers.dev/mcp
Route: I'm doing this alone for the hackathon
Hours: maximum 1 hour

## What I built and how to run it

this server has tag for the complaints or additional things a notes has

A rep can now read or attach a note as a resource. A manager can pick a prompt that asks for a report of the week's notes.

Run every command from inside `step-03-resources-and-prompts`:

- `npm install` installs the packages.
- `npm run dev` runs the server on this computer.
- `npm run typecheck` and `npm test` check it.
- `npm run deploy` puts it online.

## My decisions

storing a tag on each note, using a fixed list of tags, and putting the customer first in the label

Why: I used a fixed list because without it the tags were mixing

## Tool, resource or prompt?

| Feature | Kind | Who decides to use it | Why |
| --- | --- | --- | --- |
| `list_notes`, `get_note` | Tool | The model | The model looks notes up when a question needs them. |
| `create_note`, `delete_note` | Tool | The model | They change what is saved, and only a tool can do that. |
| `note://{id}` | Resource | The app or the person | A rep can put one exact note in the chat, without hoping that the model fetches it. |
| `summarize_notes` | Prompt | The person | A manager picks the same request from a menu, instead of typing it again. |

Nothing has to move. The notes are offered both as tools and as a resource on purpose, because not every app shows resources.

## Prompts today, and skills

MCP prompts are still in the spec, but few servers use them. A person has to find the prompt in a menu, and many apps don't show that menu.

A skill served over MCP (step 10) also holds instructions for a task, but it works differently:

- **Who picks it:** the model, from the skill's description. A person picks a prompt.
- **When it loads:** when the task needs it. A prompt loads when somebody clicks it.
- **Across apps:** a skill needs no menu, because the person just asks in their own words. The app must still support skills.

## How each app shows resources and prompts

Tested on 30 December 2026.

| App | Tools | Resources | Prompts |
| --- | --- | --- | --- |
| Claude | Work | Not in the + menu | Not in the + menu. The prompt's text works when I paste it. |
| ChatGPT | Work | Not in the + menu | Not in the + menu |
| MCP Inspector | Not tried in this step | Work | Work |

Screenshots: `claude.png` (saving notes with tags), `claude-summary.png` (the summary), `chatgpt.png`, `inspector-resource.png` and `inspector-prompt.png`.

## Practice

Practice: 1 C, 2 D, 3 A, 4 A, 5 B, 6 D, 7 C, 8 A, 9 A, 10 A, 11 A, 12 D, 13 B, 14 A, 15 D

## Reflection

- What I learned: I learned about tags and how we can implement
- What was hard, and how I got past it: it was hard when I looked for the notes in Claude's + menu, and they weren't there. I got past it by using the MCP Inspector.
- What I will learn next on my own: I'll learn more about enum and what a model handles and how
