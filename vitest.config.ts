import path from "path"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "packages/*/src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@userspace-dev/ansi": path.resolve(__dirname, "packages/ansi/src"),
      "@": path.resolve(__dirname, "src"),
    },
  },
})
