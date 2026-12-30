import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    // The name becomes part of the public URL, so each step has its own.
    name: "learn-mcp-step-02",
    // Fixes which version of the Workers runtime this server gets, so that a
    // later change at Cloudflare can't alter how it behaves.
    compatibilityDate: "2026-12-30",
    entrypoint,
    env: {
      // The notes live in Workers KV, which every copy of the Worker can read.
      NOTES: bindings.kv({ id: "01be8b8b25334b539572441d22b26de8" }),
    },
    observability: { logs: { enabled: true } },
  },
});
