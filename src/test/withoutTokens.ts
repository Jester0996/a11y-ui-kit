import tokensCss from "../styles/tokens.css?raw";

const TOKEN_NAMES = [
  ...new Set(
    [...tokensCss.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/(--[\w-]+)\s*:/g)]
      .map(([, name]) => name)
      .filter((name): name is string => name !== undefined),
  ),
];

/**
 * Makes every design token behave as if tokens.css was never loaded.
 *
 * `initial` is the guaranteed-invalid value for a custom property, so
 * `var(--token, fallback)` takes its fallback. Use it in a story to prove
 * that a component stays usable without the tokens, and call the returned
 * function to put the tokens back.
 */
export function withoutTokens(): () => void {
  const root = document.documentElement;

  for (const name of TOKEN_NAMES) {
    root.style.setProperty(name, "initial");
  }

  return () => {
    for (const name of TOKEN_NAMES) {
      root.style.removeProperty(name);
    }
  };
}
