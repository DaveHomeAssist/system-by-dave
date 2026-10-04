import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { environment: "node", include: ["apps/unified-video/src/**/*.test.ts"] },
});
