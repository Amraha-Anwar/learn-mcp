import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    // The name becomes part of the public URL, so each step has its own.
    name: "learn-mcp-step-01",
    // Fixes which version of the Workers runtime this server gets, so that a
    // later change at Cloudflare can't alter how it behaves.
    compatibilityDate: "2026-12-29",
    entrypoint,
    observability: { logs: { enabled: true } },
  },
});
