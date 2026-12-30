# Step 02 notes: Designing Good Tools

Live server: https://learn-mcp-step-02.amrahaanwar.workers.dev/mcp
Route: I'm doing this alone for the hackathon
Hours: 2 hours approx

## What I built and how to run it

This server creates, list, get and delete the stockroom notes.

Run every command from inside `step-02-tool-design`:

- `npm install` installs the packages.
- `npm run dev` runs the server on this computer.
- `npm run typecheck` and `npm test` check it.
- `npx cf deploy` puts it online.

## My decisions

I decided to make it explicit in the prompts to ask the claude not to save notes in it's memory and use the server, keep the 'status' field for future if we add the edit tool later in case of unresolved status.

## Practice

Practice: 1 B, 2 C, 3 B, 4 B, 5 C, 6 C, 7 D, 8 A, 9 B, 10 A, 11 B, 12 D, 13 B, 14 C, 15 D

## Reflection

- What I learned: I learned that the labels won't really effect the functionality of the tool and how a good description should be written
- What was hard, and how I got past it: on first try, claude was using it's own memory to save my given info instad of making a note using my server, then I updated the description and added this explicitly in prompt to make a note
- What I will learn next on my own: More about labels, tools , how they work
