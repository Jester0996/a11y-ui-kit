import { readFileSync } from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/**
 * Ships the design tokens as a standalone stylesheet next to the bundle:
 * consumers import `a11y-ui-kit/tokens.css` once and may replace it with
 * their own theme. The component styles carry fallback values, so the
 * components stay usable even when the tokens are not loaded.
 */
function emitTokens(): Plugin {
  const tokensPath = path.resolve(import.meta.dirname, "src/styles/tokens.css");

  return {
    name: "a11y-ui-kit:emit-tokens",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "tokens.css",
        source: readFileSync(tokensPath, "utf8"),
      });
    },
  };
}

// Library build. Type declarations are emitted afterwards by
// `tsc --project tsconfig.build.json` (see the `build:lib` script).
export default defineConfig({
  plugins: [react(), emitTokens()],

  // The demo's static files (favicon) must not end up in the package.
  publicDir: false,

  build: {
    outDir: "lib-dist",
    emptyOutDir: true,

    lib: {
      entry: "src/index.ts",
      // ESM only: package.json "exports" has no CommonJS entry point.
      formats: ["es"],
      fileName: "index",
      cssFileName: "a11y-ui-kit",
    },

    rolldownOptions: {
      external: [/^react(?:\/.*)?$/, /^react-dom(?:\/.*)?$/, /^@radix-ui\/.*/],
    },
  },
});
