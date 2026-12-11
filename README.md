# a11y-ui-kit

[![CI](https://github.com/Jester0996/a11y-ui-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/Jester0996/a11y-ui-kit/actions/workflows/ci.yml)

**An accessible React component library built with Radix UI, TypeScript, and Storybook.**

a11y-ui-kit is a personal project focused on building reusable, accessible UI components with an emphasis on keyboard navigation, focus management, semantic HTML, and ARIA.

The goal is to explore how accessibility principles can be translated into practical component APIs, reusable styles, and testable user interactions.

**Project status:** In development. The package is not published to npm yet.

## Problem

Interface libraries often look finished while their keyboard behavior, focus handling, accessible names, and error announcements are left to the application. This project builds a small set of components where those details are part of the API, are enforced by TypeScript where possible, and are checked by tests that run on every change.

## Links

- **Repository:** [github.com/Jester0996/a11y-ui-kit](https://github.com/Jester0996/a11y-ui-kit)
- **Continuous integration:** the badge above links to the workflow runs.
- **Storybook:** not published yet. The `pages.yml` workflow deploys it together with the demo page after GitHub Pages is enabled (see [Continuous Integration](#continuous-integration)); until then run it locally with `pnpm storybook`. When the first deployment has finished, the address is shown in the workflow run and under **Environments → github-pages**; the demo page links to Storybook automatically.

## Overview

The project demonstrates how to build, test, and document accessible React components using Radix UI primitives and modern frontend tooling.

Current focus areas:

- Accessible component APIs and reusable UI patterns.
- Keyboard navigation and interaction states.
- Focus management and visible focus indicators.
- Semantic HTML and appropriate ARIA attributes.
- Reduced-motion preferences.
- Component documentation and interaction testing.

## Tech Stack

| Technology      | Purpose                                            |
| --------------- | -------------------------------------------------- |
| React 19        | UI development                                     |
| TypeScript      | Static typing                                      |
| Vite            | Development server, app and library builds         |
| Radix UI        | Accessible component primitives                    |
| CSS Modules     | Component-level styling                            |
| Storybook 10    | Component documentation and isolated development   |
| Vitest          | Automated testing                                  |
| Playwright      | Browser-based testing                              |
| Testing Library | Component interaction testing                      |
| Oxlint          | Code linting                                       |
| Prettier        | Code formatting                                    |
| GitHub Actions  | Continuous integration and GitHub Pages deployment |

## Installation

### As a package

The package is not published to npm yet, so the commands below describe how it is meant to be used once it is. Build it locally with `pnpm build:lib` to try it today.

```bash
pnpm add a11y-ui-kit react react-dom
```

React 19 is required: the components take `ref` as a regular prop, which React 18 does not support. The package is ESM only.

Import the design tokens and the component styles once, at the entry point of the application:

```tsx
import "a11y-ui-kit/tokens.css";
import "a11y-ui-kit/styles.css";
```

`tokens.css` defines the CSS custom properties (colors, focus ring, radii, shadows, z-index layers). Every component style carries a fallback value for every token it uses, so a component stays readable and keeps a visible focus ring even when `tokens.css` is not loaded. To restyle the library, load your own file with the same custom properties instead of `tokens.css`.

### From source

Clone the repository and navigate to the project directory:

```bash
git clone https://github.com/Jester0996/a11y-ui-kit.git
cd a11y-ui-kit
```

Install dependencies (use pnpm only: do not run `npm install` in this project):

```bash
pnpm install
```

Install the Chromium build used by the Storybook and browser tests:

```bash
pnpm exec playwright install chromium
```

### Requirements for development

- Node.js 24, pinned in `.nvmrc`. The published `package.json` has no `engines` field, so the Node version of the development tools is not imposed on people who install the package.
- pnpm, using the version specified in `package.json` under `packageManager`.

## Quick Example

```tsx
import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "a11y-ui-kit";

function Example() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">Export</Button>
        </TooltipTrigger>

        <TooltipContent>CSV file, up to 10 MB</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
```

## Components

The library is being developed incrementally. The table below distinguishes implemented components from planned work.

| Component   | Status      | Features                                                     |
| ----------- | ----------- | ------------------------------------------------------------ |
| Button      | Implemented | Variants, sizes, disabled and loading states                 |
| Dialog      | Implemented | Modal interaction, focus management, keyboard dismissal      |
| Tabs        | Implemented | Keyboard-accessible tab navigation (WAI-ARIA tabs pattern)   |
| Tooltip     | Implemented | Accessible contextual information, dismissible and hoverable |
| TextField   | Implemented | Required label, description, announced error                 |
| FormField   | Planned     | Label, description and error wiring for any control          |
| Combobox    | Planned     | WAI-ARIA combobox pattern with asynchronous options          |
| Toast       | Planned     | Status messages in a live region                             |
| Checkbox    | Planned     | Accessible selection control                                 |
| Switch      | Planned     | Accessible toggle control                                    |
| AlertDialog | Planned     | Confirmation of important actions                            |

### Button

A reusable button component with multiple visual variants and sizes.

**Variants:**

- `primary`
- `secondary`
- `outline`
- `danger`

**Sizes:**

- `sm`
- `md`
- `lg`

**Supported states:**

- Default
- Disabled
- Loading
- ARIA-disabled

The loading state keeps the button in the keyboard focus order while preventing interaction.

Example:

```tsx
import { Button } from "a11y-ui-kit";

function Example() {
  return (
    <>
      <Button variant="primary">Save changes</Button>

      <Button variant="secondary">Cancel</Button>

      <Button variant="danger">Delete</Button>
    </>
  );
}
```

### Dialog

A modal dialog built on top of `@radix-ui/react-dialog`.

**Features:**

- Accessible name enforced by types: pass exactly one of `title` (a visible heading rendered by the component), `aria-label`, or `aria-labelledby` to `DialogContent`. Radix itself does not warn about a dialog without a name.
- Accessible description.
- Keyboard interaction.
- Focus management.
- Focus containment while open.
- Escape key dismissal.
- Focus restoration to the trigger.
- Reduced-motion support.
- Customizable content and footer.
- English close button label by default; pass `closeLabel` to translate it.

Example:

```tsx
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "a11y-ui-kit";

function Example() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>

      <DialogContent title="Save changes?">
        <DialogDescription>You have unsaved changes.</DialogDescription>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>

          <DialogClose asChild>
            <Button variant="primary">Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

### Tabs

Accessible tabs built on top of `@radix-ui/react-tabs` and the WAI-ARIA tabs pattern.

**Features:**

- `tablist`, `tab`, and `tabpanel` roles with accessible names.
- Roving tabindex: only the active tab is in the Tab order.
- Arrow keys switch tabs; `Home` and `End` jump to the first and last tab.
- `Tab` moves focus from the tab list into the open panel.
- The tab list requires an accessible name: pass `aria-label` or `aria-labelledby`. The type system rejects a list without one.
- The tab list scrolls horizontally when the tabs do not fit, so a narrow viewport (320 CSS pixels) does not force the page to scroll in two directions.

Example:

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "a11y-ui-kit";

function Example() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Project details">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">General information.</TabsContent>
      <TabsContent value="activity">Latest changes.</TabsContent>
    </Tabs>
  );
}
```

### Tooltip

A tooltip built on top of `@radix-ui/react-tooltip`.

**Features:**

- Opens on keyboard focus and on hover.
- Dismissible with `Escape` without moving focus. Inside a Dialog the first `Escape` closes only the tooltip.
- Stays open while the pointer is over the tooltip itself.
- While it is open, the tooltip describes the trigger through `aria-describedby`. A closed tooltip is not attached to the trigger: the attribute is absent.
- Works on a button with `aria-disabled`, so the reason an action is unavailable can be explained to keyboard users. A button with the `disabled` attribute cannot receive focus and cannot show a tooltip.

**Limitation:** a tooltip does not open on touch screens. Do not put information in it that is required to use the interface. Do not repeat the trigger's `aria-label` in the tooltip text, because the name would be announced twice.

Wrap the application once in `TooltipProvider`; rendering a `Tooltip` without it throws an error. See [Quick Example](#quick-example).

### TextField

A text input with a required visible label.

**Features:**

- The `label` prop is required. A placeholder does not replace it.
- Optional `description` and `error` texts are linked to the input through `aria-describedby`, merged with any value you pass yourself.
- The input gets `aria-invalid` while an error is shown.
- The error is rendered in an always-mounted `aria-live="polite"` region, so a screen reader announces it when it appears.
- All standard `input` props are passed through, including `ref`.

The component shows whatever `error` it receives, so the application decides when an error appears. The example below follows the order used by the demo page and the Storybook stories (the reference implementation is `src/examples/useEmailField.ts`):

1. No error before the user types anything, and tabbing through an empty field does not create one.
2. Leaving a non-empty field validates it.
3. While an error is shown it follows the input and disappears as soon as the value is fixed.
4. Submitting validates the field and moves focus to it when it is invalid.

```tsx
import { useRef, useState } from "react";

import { Button, TextField } from "a11y-ui-kit";

function validateEmail(value: string): string {
  if (value.trim() === "") {
    return "Enter your email.";
  }

  return /^\S+@\S+\.\S+$/.test(value)
    ? ""
    : "Enter an address in the format name@example.com.";
}

function SubscribeForm() {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();

        const message = validateEmail(value);

        setError(message);

        if (message) {
          inputRef.current?.focus();
        }
      }}
    >
      <TextField
        ref={inputRef}
        label="Email"
        description="We will send a sign-in link to this address."
        type="email"
        required
        value={value}
        error={error}
        onChange={(event) => {
          setValue(event.target.value);

          if (error) {
            setError(validateEmail(event.target.value));
          }
        }}
        onBlur={() => {
          if (value !== "") {
            setError(validateEmail(value));
          }
        }}
      />

      <Button type="submit">Subscribe</Button>
    </form>
  );
}
```

## Accessibility

Accessibility is a central design consideration throughout the project.

The implementation and development goals include:

- Semantic HTML elements.
- Appropriate ARIA attributes and accessible names.
- Keyboard-operable controls.
- Visible focus indicators.
- Predictable focus management.
- Support for `prefers-reduced-motion`.
- Accessible loading and disabled states.
- Meaningful status announcements where needed.

The project uses Radix UI primitives to provide accessible interaction patterns while keeping component styling and APIs under custom implementation.

**Accessibility target: WCAG 2.2 Level AA.**

This is a development target, not a claim of certified or fully verified WCAG conformance. Automated testing covers only part of accessibility. Manual keyboard, screen reader, contrast, and browser checks are also necessary.

### Accessibility matrix

What has been checked so far, and how. "Not tested" means exactly that: no result exists yet.

| Component | Keyboard and ARIA, unit tests (jsdom) | Interaction tests and axe, Storybook (Chromium) | `forced-colors` styles | NVDA, Chrome and Firefox |
| --------- | ------------------------------------- | ----------------------------------------------- | ---------------------- | ------------------------ |
| Button    | Yes                                   | Yes                                             | No dedicated rules     | Not tested               |
| Dialog    | Yes                                   | Yes                                             | CSS rules, not checked | Not tested               |
| Tabs      | Yes                                   | Yes, including a 320 px reflow story            | CSS rules, not checked | Not tested               |
| TextField | Yes                                   | Yes                                             | Checked in Chromium    | Not tested               |
| Tooltip   | Yes                                   | Yes                                             | CSS rules, not checked | Not tested               |

- axe runs inside every story with the `target-size` rule (WCAG 2.2, success criterion 2.5.8) switched on; it is off by default in axe-core. A violation fails the test run.
- The TextField `forced-colors` check is a Vitest browser test that emulates the mode in Chromium; it does not replace a check on a real Windows high-contrast theme.
- Firefox and Safari are not part of the automated runs.

### Manual checks that automation does not cover

axe finds only part of the WCAG 2.2 criteria. Until the checks below are automated, repeat them by hand for every new component or visual change. Verify the wording of each criterion on [w3.org/WAI/WCAG22](https://www.w3.org/WAI/WCAG22/quickref/).

- **2.4.11 Focus Not Obscured (Minimum):** with the keyboard, move through the component and confirm that the focused element is not hidden behind a sticky header, a toast, or another overlay. This matters most for future Toast notifications.
- **2.5.8 Target Size (Minimum):** for any control that axe cannot measure (for example custom hit areas), confirm that the target is at least 24 by 24 CSS pixels or has enough spacing around it. In an experiment, axe did not report two 12-pixel buttons that contained a `<span>`, while it did report the same buttons with plain text, so a passing result does not prove the size is sufficient. The cause was not investigated.
- **1.4.10 Reflow:** at a 320 px viewport width, confirm that nothing requires scrolling in two directions.

## Design Decisions

- **Radix UI primitives for Dialog, Tabs and Tooltip.** The reasons, the alternatives and the conditions under which the choice should be revisited are in [ADR 0001](docs/adr/0001-radix-ui-primitives.md) (status: Proposed).
- **Accessible names are required by types.** `DialogContent` needs `title`, `aria-label` or `aria-labelledby`; `TabsList` needs `aria-label` or `aria-labelledby`; `TextField` needs `label`.
- **The component decides how an error looks, the application decides when it appears.** See the TextField example.
- **Tokens with fallbacks.** Component styles use `var(--token, fallback)`, so they work without `tokens.css`. A unit test checks that every fallback equals the token's value, and that no color literal is left outside a fallback.
- **React 19 only, ESM only.** Components rely on `ref` as a prop. The package exports an ES module, type declarations, `a11y-ui-kit/styles.css` and `a11y-ui-kit/tokens.css`.
- **`lib-dist` for the library, `dist` for the demo.** `pnpm build:lib` writes to `lib-dist`, `pnpm build` writes the demo page to `dist`, so the GitHub Pages workflow never publishes the package build by accident.

## Known Limitations

- A tooltip does not open on touch screens.
- Only a light theme exists; there is no dark or high-contrast theme and no theme switcher.
- Screen reader results (NVDA with Chrome and Firefox) do not exist yet.
- Storybook tests run only in Chromium.
- The `forced-colors` rules of Dialog, Tabs and Tooltip have not been checked on a real Windows high-contrast theme.
- The package is not published; its exports are verified with the local build and `npm pack --dry-run`, not with a real installation from a registry.
- Storybook uses the `react-docgen` parser, not `react-docgen-typescript`: TypeScript 7 does not ship the compiler API that the latter needs. Props that are inherited from a type outside the file may be missing from the generated tables.
- `pnpm audit` reports moderate advisories in `glob` and `minimatch`, which are installed by `@joshwooding/vite-plugin-react-docgen-typescript` (a dependency of `@storybook/react-vite`). That plugin is loaded only when `reactDocgen` is `"react-docgen-typescript"`, and this project sets `"react-docgen"`. `pnpm audit --prod` is clean and runs in CI.

## Testing

The project uses Vitest, Testing Library, and Storybook-based browser testing.

| Tool                          | Purpose                                          |
| ----------------------------- | ------------------------------------------------ |
| Vitest                        | Running automated tests                          |
| Testing Library               | Testing component behavior and user interactions |
| Playwright                    | Browser-based testing with Chromium              |
| Storybook                     | Isolated component development and documentation |
| Storybook accessibility addon | Identifying potential accessibility violations   |

Storybook stories can include interaction tests using `play` functions to verify keyboard behavior, focus management, and component states.

### Available commands

Run all automated tests (unit, browser, and Storybook projects):

```bash
pnpm test
```

Run unit tests only:

```bash
pnpm test:unit
```

Run Storybook browser tests only:

```bash
pnpm test:storybook
```

Run the Vitest browser tests (real Chromium, for example the `forced-colors` check):

```bash
pnpm test:browser
```

Generate unit test coverage. The run fails when coverage drops below the thresholds in `vite.config.ts`:

```bash
pnpm test:coverage
```

Build the demo page:

```bash
pnpm build
```

Build the library into `lib-dist`:

```bash
pnpm build:lib
```

Build Storybook:

```bash
pnpm build-storybook
```

Run linting:

```bash
pnpm lint
```

Run TypeScript checks (the app, the tests, and the `.storybook` folder):

```bash
pnpm typecheck
```

Check formatting:

```bash
pnpm format:check
```

## Verification Status

### Automated checks

The project includes automated tests and build checks for component behavior and code quality.

The verification workflow covers:

- Unit and interaction tests.
- Keyboard interaction and focus behavior.
- Storybook browser tests.
- Accessibility checks through the Storybook accessibility addon. Violations fail the Storybook test run (`a11y.test: "error"` in `.storybook/preview.tsx`). axe runs after the `play` function, so a dialog has to be open at the end of a story to be checked, which is what `Dialog › Open` does.
- TypeScript checks, including strict options for a public API (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- Production builds of the demo page, the library, and Storybook.
- Linting and formatting.
- A continuous integration workflow that runs these checks on every push to `main` and on pull requests (see [Continuous Integration](#continuous-integration)).

Automated accessibility checks can identify some common issues, but passing them does not establish full accessibility conformance.

### Remaining verification work

The following areas require additional verification or documentation:

- Manual screen reader testing, including NVDA.
- Testing with additional screen reader and browser combinations, including Firefox.
- Dark theme support, which is not yet implemented.
- Windows high-contrast and `forced-colors` mode on a real theme.
- The manual checks listed in [Accessibility](#manual-checks-that-automation-does-not-cover).
- Documentation of accessibility testing results in `docs/`.

## Development

Start the Vite development server:

```bash
pnpm dev
```

Start Storybook and open `http://localhost:6006`:

```bash
pnpm storybook
```

Preview the production build of the demo page:

```bash
pnpm preview
```

## Continuous Integration

Two GitHub Actions workflows live in `.github/workflows/`:

- `ci.yml` runs on pushes to `main` and on pull requests: `pnpm install --frozen-lockfile`, lint, type check, formatting check, all tests (with Chromium installed through Playwright), the coverage thresholds, the demo build, the library build, `npm pack --dry-run`, the Storybook build, and `pnpm audit --prod`.
- `pages.yml` publishes the demo application at the site root and Storybook under `/storybook/` on GitHub Pages. It runs after a successful `CI` run on `main`, or manually.

`.github/dependabot.yml` asks Dependabot for weekly pull requests: minor and patch updates are grouped in one pull request, major updates arrive separately, and `@types/node` stays on the Node.js version from `.nvmrc`.

Before the first deployment enable Pages in the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**. The published address is shown in the workflow run and under **Environments → github-pages**.

The workflows assume that the default branch is `main` and that the site is served from `https://<owner>.github.io/<repository>/`. For a custom domain, adjust `VITE_BASE` and `VITE_STORYBOOK_URL` in `pages.yml`.

## Project Structure

```text
a11y-ui-kit/
├── .github/
│   ├── dependabot.yml
│   └── workflows/
│       ├── ci.yml
│       └── pages.yml
├── .storybook/
│   ├── main.ts
│   ├── manager.ts
│   └── preview.tsx
├── docs/
│   └── adr/
│       └── 0001-radix-ui-primitives.md
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Button/
│   │   │   ├── Button.module.css
│   │   │   ├── Button.stories.tsx
│   │   │   ├── Button.test.tsx
│   │   │   ├── Button.tsx
│   │   │   └── index.ts
│   │   ├── Dialog/
│   │   │   ├── Dialog.module.css
│   │   │   ├── Dialog.stories.tsx
│   │   │   ├── Dialog.test.tsx
│   │   │   ├── Dialog.tsx
│   │   │   └── index.ts
│   │   ├── Tabs/
│   │   │   ├── Tabs.module.css
│   │   │   ├── Tabs.stories.tsx
│   │   │   ├── Tabs.test.tsx
│   │   │   ├── Tabs.tsx
│   │   │   └── index.ts
│   │   ├── TextField/
│   │   │   ├── TextField.browser.test.tsx
│   │   │   ├── TextField.module.css
│   │   │   ├── TextField.stories.tsx
│   │   │   ├── TextField.test.tsx
│   │   │   ├── TextField.tsx
│   │   │   └── index.ts
│   │   └── Tooltip/
│   │       ├── Tooltip.module.css
│   │       ├── Tooltip.stories.tsx
│   │       ├── Tooltip.test.tsx
│   │       ├── Tooltip.tsx
│   │       └── index.ts
│   ├── docs/
│   │   └── Introduction.mdx
│   ├── examples/
│   │   └── useEmailField.ts
│   ├── styles/
│   │   ├── tokens.css
│   │   └── tokens.test.ts
│   ├── test/
│   │   ├── setup.ts
│   │   └── withoutTokens.ts
│   ├── utils/
│   │   └── cx.ts
│   ├── App.module.css
│   ├── App.test.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── index.ts
│   └── main.tsx
├── .gitattributes
├── .gitignore
├── .nvmrc
├── .oxlintrc.json
├── .prettierignore
├── LICENSE
├── README.md
├── index.html
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.app.json
├── tsconfig.build.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── vite.lib.config.ts
└── vitest.shims.d.ts
```

`src/index.ts` is the public entry point of the package. The `lib-dist/` folder (the library build) and `dist/` (the demo build) are generated and ignored by Git.

The lint configuration switches off two `jsx-a11y` rules (`no-noninteractive-element-to-interactive-role`, `prefer-tag-over-role`) for the future `src/components/Combobox/` and `src/components/Toast/` folders: the WAI-ARIA combobox and live-region patterns need those roles on non-native elements. All other components keep the rules on.

## Roadmap

The roadmap tracks implemented functionality and planned improvements.

### Completed

- [x] Set up React, TypeScript, and Vite.
- [x] Integrate Radix UI primitives.
- [x] Implement the Button component with variants, sizes, and interaction states.
- [x] Implement the Dialog component with keyboard interaction and focus management.
- [x] Implement accessible Tabs.
- [x] Implement Tooltip.
- [x] Implement TextField.
- [x] Add component stories to Storybook.
- [x] Introduce shared design tokens.
- [x] Add automated component tests.
- [x] Configure Storybook and browser testing tools.
- [x] Configure a GitHub Actions CI workflow.
- [x] Expand keyboard interaction and accessibility tests.
- [x] Build the library (`lib-dist`) with a single entry point, type declarations, and exported styles.
- [x] Write a draft ADR for the choice of Radix UI.

### In progress / Planned

- [ ] FormField: label, description, and error wiring with `aria-describedby`.
- [ ] Combobox following the WAI-ARIA Authoring Practices, with asynchronous loading.
- [ ] Toast with a live region.
- [ ] Design tokens as a DTCG JSON file, with light, dark, and high-contrast themes.
- [ ] Component pages: when to use and when not to, keyboard table, states, screen reader results, known limits.
- [ ] Manual screen reader testing notes (NVDA with Chrome and Firefox).
- [ ] Verify Windows high-contrast mode.
- [ ] Publish the package to npm with versioned releases.
- [ ] Publish Storybook documentation (the workflow is ready; enable GitHub Pages).
- [ ] Complete the Checkbox and Switch components.
- [ ] Add AlertDialog for destructive actions.

## License

[MIT](LICENSE)

## Author

Created as a personal project to explore the intersection of frontend engineering, UI development, and digital accessibility.

---

**a11y-ui-kit — Building interfaces that work for everyone.**
