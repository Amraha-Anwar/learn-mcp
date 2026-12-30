# A bad tool and a good one

Both tools save a note. The bad one is `process` in [`src/bad-example.ts`](src/bad-example.ts), which the server never registers. The good one is `create_note` in [`src/index.ts`](src/index.ts).

The request: "Save a note: Ali at Karachi Foods wants a price list on Friday."

| Part | Bad: `process` | Good: `create_note` | Why it matters |
| --- | --- | --- | --- |
| Name | Could mean anything | Uses the user's words, "note" and "save" | Some clients search tool names for words from the request, so `process` may never be found |
| Description | None | Says what it does, when to use it and what it can't do | The model can't see the code, so it would have to guess |
| Inputs | `data` and `type`, both optional | `customer` and `text`, both required, each with an example | An empty call to `process` is accepted. The same call to `create_note` is refused, with the reason |
| Limits | None | 80 characters for the customer, 1,000 for the text | A mistake is caught before anything is saved |
| Storage | Saves under `type`, so a second note can overwrite the first | Every note gets its own id from the server | Notes don't disappear |
| Reply | "OK" | The customer and the new id, as text and as fields | The model can tell the user what was saved, and use the id in the next call |
| Labels | None, so a host must assume the worst | Says that it writes but never overwrites | The host can choose a fitting permission prompt |

The model chooses a tool from its name, description and inputs. `create_note` answers its three questions (is this the right tool, what do I send, did it work?), and `process` answers none of them.
