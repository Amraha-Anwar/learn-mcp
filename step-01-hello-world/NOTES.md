# Step 01 notes: Hello World

Live server: https://learn-mcp-step-01.amrahaanwar.workers.dev/mcp
Route: I'm doing this alone for the hackathon
Hours: about 1 hour only

## What I built and how to run it

A mini MCP server which handles 2 tools , one is greet and the other is get_time.

The server has two tools, `greet` and `get_time`. It has no sign-in, so anyone with the URL can call them.

Run every command from inside `step-01-hello-world`. It needs Node.js 24 or later.

### Run it on this computer

```bash
npm install
npm run dev
```

`npm run dev` prints a local address, such as `http://localhost:5173/`. The MCP endpoint is that address plus `/mcp`. Press Ctrl+C to stop it.

### Test it

```bash
npm run typecheck
npm test
```

- `npm run typecheck` checks the TypeScript types.
- `npm test` sends 20 `greet` calls at the same time and checks that each one gets its own name back, and checks how `get_time` answers a valid, a missing and a wrong timezone.

To call the tools by hand, keep `npm run dev` running and start the MCP Inspector in a second terminal:

```bash
npx @modelcontextprotocol/inspector
```

In the page that opens, choose **Add Servers**, then **Add manually…**. Set the transport to `streamable-http` and the URL to the local `/mcp` address, then switch the new server on.

### Deploy it

```bash
npx cf auth login
npx cf deploy
```

- `npx cf auth login` opens the browser to sign in to Cloudflare.
- `npx cf deploy` puts the server online and prints its public address. The MCP endpoint is that address plus `/mcp`.

A new Cloudflare account needs a `workers.dev` name before its first deploy. A new address can take a minute or two to start working.

## My decisions

It prints an error with meaningful message along with a suggestion of how you should enter your area (city/region)

## Practice

Practice: 1 B, 2 A, 3 C, 4 C, 5 D, 6 A, 7 D, 8 A, 9 B, 10 B, 11 A, 12 C, 13 B, 14 B, 15 B

## Reflection

- What I learned: I learned how server creation works and what are the things we should keep in mind while building it
- What was hard, and how I got past it: I worked through why Asia/Lahore fails, and the difference between the client and the model.
- What I will learn next on my own: I would learn about MCP Servers more deeply
