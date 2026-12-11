import type { FormEvent } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { useEmailField } from "../../examples/useEmailField";
import { withoutTokens } from "../../test/withoutTokens";
import { Button } from "../Button";

import { TextField } from ".";

const meta = {
  title: "Components/TextField",
  component: TextField,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Text input with a visible label, an optional hint and an announced",
          "error. The component only *displays* the error; when it appears is",
          "decided by the form. The stories show the recommended timing: no",
          "error before the user types, an error after leaving a non-empty",
          "field, and an error after submitting with focus moved to the field.",
        ].join("\n"),
      },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: "100%", maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: "Email",
    type: "email",
    autoComplete: "email",
  },
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

// Default
//
// Before the user types anything there is no error.

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The visible label gives the field its accessible name.
    const input = canvas.getByRole("textbox", { name: "Email" });

    await expect(input).not.toHaveAttribute("aria-invalid");

    await userEvent.tab();

    await expect(input).toHaveFocus();

    await userEvent.type(input, "anna@example.com");

    await expect(input).toHaveValue("anna@example.com");
  },
};

// WithDescription

export const WithDescription: Story = {
  args: {
    description: "We will send a sign-in link to this address.",
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.getByRole("textbox", { name: "Email" }),
    ).toHaveAccessibleDescription(
      "We will send a sign-in link to this address.",
    );
  },
};

// Required

export const Required: Story = {
  args: {
    required: true,
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // The asterisk is hidden from screen readers; the attribute conveys it.
    const input = canvas.getByRole("textbox", { name: "Email" });

    await expect(input).toBeRequired();
  },
};

// WithError
//
// A static error, for reviewing the visual state.

export const WithError: Story = {
  args: {
    description: "We will send a sign-in link to this address.",
    error: "Enter an address in the format name@example.com.",
    defaultValue: "anna@",
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const input = canvas.getByRole("textbox", { name: "Email" });

    await expect(input).toBeInvalid();
    await expect(input).toHaveAttribute("aria-invalid", "true");

    // The hint and the error are read together with the field.
    await expect(input).toHaveAccessibleDescription(
      /We will send a sign-in link to this address\..*Enter an address in the format/,
    );
  },
};

// Disabled

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: "anna@example.com",
  },
};

// Forms
//
// Both stories below use the same `useEmailField` hook as the demo page,
// so the timing of the error is defined in one place.

function SubscribeForm() {
  const email = useEmailField();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    email.validate();
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      style={{ display: "grid", gap: 16 }}
    >
      <TextField
        {...email.fieldProps}
        label="Email"
        type="email"
        autoComplete="email"
        required
      />

      <Button type="submit">Subscribe</Button>
    </form>
  );
}

// ErrorAfterBlur
//
// Tabbing through an empty field is not an error. A non-empty value is
// checked when the user leaves the field, and the error disappears as soon
// as the value is fixed.

export const ErrorAfterBlur: Story = {
  render: () => <SubscribeForm />,

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const input = canvas.getByRole("textbox", { name: "Email" });

    // Passing through the empty field creates no error.
    await userEvent.tab();

    await expect(input).toHaveFocus();

    await userEvent.tab();
    await userEvent.tab({ shift: true });

    await expect(input).toHaveFocus();
    await expect(input).not.toHaveAttribute("aria-invalid");

    // An invalid value is reported after leaving the field.
    await userEvent.type(input, "anna@");
    await expect(input).not.toHaveAttribute("aria-invalid");

    await userEvent.tab();

    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription(
      "Enter an address in the format name@example.com.",
    );

    // Fixing the value removes the error while the user types.
    await userEvent.click(input);
    await userEvent.type(input, "example.com");

    await expect(input).not.toHaveAttribute("aria-invalid");
    await expect(input).not.toHaveAccessibleDescription();
  },
};

// ErrorAfterSubmit
//
// Submitting an empty form shows the error and moves focus to the field.

export const ErrorAfterSubmit: Story = {
  render: () => <SubscribeForm />,

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const input = canvas.getByRole("textbox", { name: "Email" });

    await expect(input).not.toHaveAttribute("aria-invalid");

    await userEvent.click(canvas.getByRole("button", { name: "Subscribe" }));

    await expect(input).toHaveFocus();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription("Enter your email.");
  },
};

// WithoutTokens
//
// The component styles carry fallback values, so without tokens.css the
// field keeps its border and a visible focus ring.

export const WithoutTokens: Story = {
  play: async ({ canvasElement }) => {
    const restoreTokens = withoutTokens();

    try {
      const input = within(canvasElement).getByRole("textbox", {
        name: "Email",
      });

      await expect(getComputedStyle(input).borderTopColor).toBe(
        "rgb(113, 113, 122)",
      );

      await userEvent.tab();

      await expect(input).toHaveFocus();

      const style = getComputedStyle(input);

      await expect(style.outlineStyle).toBe("solid");
      await expect(style.outlineWidth).toBe("3px");
    } finally {
      restoreTokens();
    }
  },
};
