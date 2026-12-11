import type { Meta, StoryObj } from "@storybook/react-vite";

import { expect, fn, userEvent, within } from "storybook/test";

import { withoutTokens } from "../../test/withoutTokens";

import { Button } from ".";

const meta = {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "danger"],
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
    isLoading: {
      control: "boolean",
    },
    disabled: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

// Primary

const primaryOnClick = fn();

export const Primary: Story = {
  args: {
    children: "Save",
    variant: "primary",
    size: "md",
    onClick: primaryOnClick,
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const button = canvas.getByRole("button", {
      name: "Save",
    });

    // Move focus to the button.
    await userEvent.tab();

    await expect(button).toHaveFocus();

    // Activation with Enter.
    await userEvent.keyboard("{Enter}");

    // Activation with Space.
    await userEvent.keyboard(" ");

    await expect(primaryOnClick).toHaveBeenCalledTimes(2);
  },
};

// Secondary

export const Secondary: Story = {
  args: {
    children: "Cancel",
    variant: "secondary",
    size: "md",
  },
};

// Outline

export const Outline: Story = {
  args: {
    children: "Learn more",
    variant: "outline",
    size: "md",
  },
};

// Danger

export const Danger: Story = {
  args: {
    children: "Delete",
    variant: "danger",
    size: "md",
  },
};

// Small

export const Small: Story = {
  args: {
    children: "Small button",
    size: "sm",
  },
};

// Large

export const Large: Story = {
  args: {
    children: "Large button",
    size: "lg",
  },
};

// Disabled

export const Disabled: Story = {
  args: {
    children: "Unavailable",
    disabled: true,
  },
};

// AriaDisabled

const ariaDisabledOnClick = fn();

export const AriaDisabled: Story = {
  args: {
    children: "Unavailable but focusable",
    "aria-disabled": true,
    onClick: ariaDisabledOnClick,
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const button = canvas.getByRole("button", {
      name: "Unavailable but focusable",
    });

    // Unlike disabled, the button stays in the focus order.
    await userEvent.tab();

    await expect(button).toHaveFocus();
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAttribute("aria-disabled", "true");

    // Presses do not call the handler.
    await userEvent.keyboard("{Enter}");
    await userEvent.click(button);

    await expect(ariaDisabledOnClick).not.toHaveBeenCalled();
  },
};

// Loading

const loadingOnClick = fn();

export const Loading: Story = {
  args: {
    children: "Saving...",
    isLoading: true,
    onClick: loadingOnClick,
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const button = canvas.getByRole("button", {
      name: "Saving...",
    });

    // A loading button stays focusable.
    await userEvent.tab();

    await expect(button).toHaveFocus();

    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button).toHaveAttribute("aria-disabled", "true");

    // Keyboard activation is blocked.
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");

    await expect(loadingOnClick).not.toHaveBeenCalled();
  },
};

// WithoutTokens
//
// The component styles carry fallback values, so without tokens.css the
// button keeps its colors and a visible focus ring. The play function
// switches every token off and checks the computed styles.

export const WithoutTokens: Story = {
  args: {
    children: "Save",
    variant: "primary",
  },

  play: async ({ canvasElement }) => {
    const restoreTokens = withoutTokens();

    try {
      const button = within(canvasElement).getByRole("button", {
        name: "Save",
      });

      await userEvent.tab();

      await expect(button).toHaveFocus();

      const style = getComputedStyle(button);

      await expect(style.outlineStyle).toBe("solid");
      await expect(style.outlineWidth).toBe("3px");
      await expect(style.outlineColor).toBe("rgb(79, 70, 229)");
      await expect(style.backgroundColor).toBe("rgb(79, 70, 229)");
      await expect(style.color).toBe("rgb(255, 255, 255)");
    } finally {
      restoreTokens();
    }
  },
};
