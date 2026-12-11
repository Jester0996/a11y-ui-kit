import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Read with node:fs: in Vitest the `?raw` import of a CSS module does not
// return the source text. Paths are plain strings because the jsdom
// environment replaces the global URL class, which node:fs then rejects.
const tokensCss = readFileSync(
  path.join(import.meta.dirname, "tokens.css"),
  "utf8",
);

const componentsDir = path.join(import.meta.dirname, "../components");

function listModuleStyles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return listModuleStyles(file);
    }

    return entry.name.endsWith(".module.css") ? [file] : [];
  });
}

const normalize = (value: string) =>
  value.replace(/\s+/g, " ").trim().toLowerCase();

const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** Declared tokens with references to other tokens resolved. */
function readTokens(): Map<string, string> {
  const declared = new Map<string, string>();

  for (const [, name, value] of stripComments(tokensCss).matchAll(
    /(--[\w-]+)\s*:\s*([^;]+);/g,
  )) {
    if (name !== undefined && value !== undefined) {
      declared.set(name, normalize(value));
    }
  }

  const resolve = (value: string): string =>
    value.replace(/var\((--[\w-]+)\)/g, (_, name: string) => {
      const target = declared.get(name);

      if (target === undefined) {
        throw new Error(`tokens.css refers to the unknown token ${name}`);
      }

      return resolve(target);
    });

  return new Map(
    [...declared].map(([name, value]) => [name, resolve(value)] as const),
  );
}

interface VarCall {
  start: number;
  end: number;
  name: string;
  fallback: string | undefined;
}

/** Finds every `var(--name, fallback)` call, including nested ones. */
function findVarCalls(css: string): VarCall[] {
  const calls: VarCall[] = [];
  let from = 0;

  for (;;) {
    const start = css.indexOf("var(", from);

    if (start === -1) {
      return calls;
    }

    let depth = 0;
    let comma = -1;
    let end = -1;

    for (let index = start + 3; index < css.length; index += 1) {
      const char = css[index];

      if (char === "(") {
        depth += 1;
      } else if (char === ")") {
        depth -= 1;

        if (depth === 0) {
          end = index;
          break;
        }
      } else if (char === "," && depth === 1 && comma === -1) {
        comma = index;
      }
    }

    if (end === -1) {
      throw new Error(`Unclosed var( at offset ${start}`);
    }

    const inner = css.slice(start + 4, comma === -1 ? end : comma);

    calls.push({
      start,
      end,
      name: inner.trim(),
      fallback: comma === -1 ? undefined : css.slice(comma + 1, end),
    });

    from = start + 4;
  }
}

/** The CSS with every var() call replaced by an empty `var()`. */
function withoutVarCalls(css: string): string {
  let result = "";
  let cursor = 0;

  for (const call of findVarCalls(css)) {
    if (call.start >= cursor) {
      result += css.slice(cursor, call.start) + "var()";
      cursor = call.end + 1;
    }
  }

  return result + css.slice(cursor);
}

const tokens = readTokens();

const styleEntries = listModuleStyles(componentsDir).map(
  (file) =>
    [
      path.relative(componentsDir, file),
      stripComments(readFileSync(file, "utf8")),
    ] as const,
);

describe("design tokens", () => {
  it("finds the component stylesheets", () => {
    expect(styleEntries.length).toBeGreaterThanOrEqual(5);
  });

  it.each(styleEntries)(
    "%s: every var() has a fallback equal to the token value",
    (_file, css) => {
      const problems: string[] = [];

      for (const { name, fallback } of findVarCalls(css)) {
        const value = tokens.get(name);

        if (value === undefined) {
          problems.push(`${name} is not declared in tokens.css`);
        } else if (fallback === undefined) {
          problems.push(`${name} has no fallback`);
        } else if (normalize(fallback) !== value) {
          problems.push(
            `${name}: fallback "${normalize(fallback)}" differs from the token "${value}"`,
          );
        }
      }

      expect(problems).toEqual([]);
    },
  );

  it.each(styleEntries)(
    "%s: has no color literals outside var() fallbacks",
    (_file, css) => {
      const bare = withoutVarCalls(css);

      expect(bare.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([]);
      expect(
        bare.match(/\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix)\(/gi) ??
          [],
      ).toEqual([]);
    },
  );

  it("orders the z-index layers: dialog < popover < skip link", () => {
    const layer = (name: string) => Number(tokens.get(name));

    expect(layer("--z-dialog")).toBeLessThan(layer("--z-popover"));
    expect(layer("--z-popover")).toBeLessThan(layer("--z-skip-link"));

    // The dialog content sits one step above its overlay and must stay
    // below popovers so tooltips work inside a dialog.
    expect(layer("--z-dialog") + 1).toBeLessThan(layer("--z-popover"));
  });
});
