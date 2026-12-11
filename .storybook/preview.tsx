import type { Preview } from "@storybook/react-vite";

// Global styles and tokens: font, colors, focus ring.
import "../src/index.css";

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // 'error': accessibility violations fail the tests and CI
      test: "error",
      config: {
        rules: [
          // WCAG 2.2, SC 2.5.8 Target Size (Minimum): off by default in axe-core.
          { id: "target-size", enabled: true },
        ],
      },
    },
    options: {
      storySort: {
        order: ["Introduction", "Components", "*"],
      },
    },
  },
};

export default preview;
