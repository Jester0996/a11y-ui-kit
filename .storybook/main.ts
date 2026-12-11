import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
  ],
  framework: "@storybook/react-vite",
  typescript: {
    // Keep the syntax-only docgen. The alternative, "react-docgen-typescript",
    // needs the TypeScript compiler API, which TypeScript 7 does not provide.
    reactDocgen: "react-docgen",
  },
};

export default config;
