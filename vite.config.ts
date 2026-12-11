/// <reference types="vitest/config" />
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";

// Both browser projects run in Chromium. Vitest names a browser instance
// after its browser, so every project needs its own instance name: two
// instances called "browser (chromium)" make `vitest run` fail at startup.
const chromium = (name: string) => ({
  enabled: true,
  headless: true,
  provider: playwright({}),
  instances: [{ browser: "chromium" as const, name }],
});

export default defineConfig({
  // For GitHub Pages the app is built with VITE_BASE=/<repository-name>/
  // (see .github/workflows/pages.yml). Locally and in Storybook it stays "/".
  base: process.env.VITE_BASE ?? "/",
  plugins: [react()],
  test: {
    // Coverage is configured at the top level, not inside projects.
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.stories.{ts,tsx}",
        "src/**/*.test.{ts,tsx}",
        "src/**/*.d.ts",
        "src/main.tsx",
        "src/test/**",
      ],
      reporter: ["text", "html"],
      // Measured coverage is 100 %; the thresholds leave a little room and
      // fail the run when the coverage drops noticeably.
      thresholds: {
        statements: 95,
        branches: 90,
        functions: 95,
        lines: 95,
      },
    },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: ["src/**/*.browser.test.{ts,tsx}"],
          setupFiles: ["./src/test/setup.ts"],
        },
      },
      {
        // Tests that need a real browser engine but are not stories, for
        // example media-feature emulation (forced colors).
        extends: true,
        test: {
          name: "browser",
          include: ["src/**/*.browser.test.{ts,tsx}"],
          browser: chromium("browser"),
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: path.join(import.meta.dirname, ".storybook"),
          }),
        ],
        test: {
          name: "storybook",
          browser: chromium("storybook"),
        },
      },
    ],
  },
});
