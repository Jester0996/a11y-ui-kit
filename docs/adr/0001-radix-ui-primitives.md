# ADR 0001: Build Dialog, Tabs and Tooltip on Radix UI primitives

- **Status:** Proposed. This is a draft written while fixing the audit remarks (defect 15). The author must review the text, fill in the open items at the end and change the status to Accepted.
- **Date:** 2026-12-11

## Context

a11y-ui-kit aims at WCAG 2.2 Level AA components with keyboard support, focus management and correct ARIA. Dialog, Tabs and Tooltip need behavior that is easy to get subtly wrong: focus trapping and restoring, roving tabindex, hiding the page behind a modal, dismissing a tooltip with `Esc`.

The project assignment says that these primitives are not to be rewritten; the library adds its own styles, tokens, required accessible names and tests on top of them. Combobox is the exception: it is to be written from the WAI-ARIA Authoring Practices without a headless library.

Facts about the current code (`package.json`, lock file):

- `@radix-ui/react-dialog`, `@radix-ui/react-tabs` and `@radix-ui/react-tooltip` are runtime dependencies. The library build keeps them (and React) external, so a consumer gets one copy.
- Radix ships without styles. All visuals live in CSS Modules and in the design tokens (`src/styles/tokens.css`).
- Radix Dialog 1.3.1 does not warn in development when the dialog has no title. The library closes this gap in its own API: `DialogContent` requires exactly one of `title`, `aria-label` or `aria-labelledby`, and the type checker rejects other combinations.
- A closed Radix tooltip does not set `aria-describedby` on its trigger; the attribute appears while the tooltip is open. Tests and documentation describe exactly this.

## Decision

Use the Radix UI primitives for Dialog, Tabs and Tooltip, wrap each of them in the library's own component with its own styling, and cover the wrapper with unit tests, Storybook interaction tests with axe, and the manual checks listed in the README.

## Alternatives

- **Write the behavior in this repository.** Gives full control, but every focus-management or keyboard bug becomes this project's bug, and the time goes to infrastructure instead of the design system. Kept only for Combobox, as the assignment requires.
- **Base UI or React Aria.** Both are headless libraries that could play the same role. They have not been evaluated in this project yet; see the open items.
- **A styled library such as MUI.** Brings a complete visual design, which this project does not want to inherit; it would make the tokens and the custom CSS pointless.

## Consequences

- Behavior fixes in the primitives reach the library through dependency updates. Dependabot is configured to propose them weekly.
- The public API of the library is not the Radix API. Wrapper types (`DialogContentProps`, `TooltipProps` and so on) are exported so that a Radix major version does not change the library's types unnoticed.
- The accessible name of a dialog and of a tab list is enforced by types, not by Radix.
- The library is tied to what Radix supports. React 19 is the only supported major (components take `ref` as a prop).

## When to reconsider (proposed triggers)

These are proposals for the author to confirm or change, not established facts.

1. The Radix packages used here stop receiving updates.
2. An accessibility bug in a needed primitive stays unfixed and cannot be worked around in the wrapper.
3. A Radix package does not work with a new React major.
4. A needed primitive does not exist in Radix.

## Open items for the author

- Compare Base UI and React Aria on the same three components and record what was found, with links to their documentation.
- Decide whether the triggers above are the right ones.
- Record the NVDA results for Dialog, Tabs and Tooltip (Chrome and Firefox) when they exist; they are the main evidence for or against this decision.
