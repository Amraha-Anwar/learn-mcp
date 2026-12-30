import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// Runs the tests inside the Workers runtime, not in plain Node.js.
export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
});
