# Lesson progress

- Step: 04, adding authorization with Better Auth and D1 (steps 00 to 03 are done)
- Last piece finished: step 03, resources and prompts, live at https://learn-mcp-step-03.amrahaanwar.workers.dev/mcp. Each note is a resource at note://{id} and has one tag from a fixed list of 7; prompt summarize_notes takes an optional tag
- Next: go over the missed step 03 practice questions, then start step 04 in a new session. Small fix to carry over: the label shows the customer twice when the text starts with the name. Turn the older Stockroom connectors off while testing, because the tool names are the same
- Tool decisions so far: a note has customer, text and tag; no status until there is an edit tool; delete_note checks the id; create_note says to use it instead of chat memory
- Check again: a tag, a resource and a prompt are three different things (mixed up once); as a tool, the model may not fetch what a person needs, and a resource makes sure (needed a hint); server work vs model work; my reason for a stored tag; why the change message reaches only open listeners; the server compares tags letter by letter, and a description is advice while an enum is a rule; labels are promises to the app and never change what a tool does; correcting a note means adding a new one; list_notes finds the id that get_note needs; async/await; client vs model; the missed step 01 and step 02 practice questions (step 02: 2 of 15 right; step 03: 9 of 15, go over 2, 3, 5, 7, 8 and 11)
- Commit summary form: `step-04: ...`
