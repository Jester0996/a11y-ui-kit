import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { withoutTokens } from "../../test/withoutTokens";
import { Button } from "../Button";
import { Dialog, DialogContent, DialogDescription } from "../Dialog";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from ".";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  subcomponents: { TooltipProvider, TooltipTrigger, TooltipContent },
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "A short hint for an element. It opens on focus and on hover,",
          "closes on Esc and does not disappear when the pointer moves onto",
          "the tooltip itself (WCAG 2.2, success criterion 1.4.13).",
          "",
          "**Provider.** `TooltipProvider` is required: wrap the application",
          "once. A `Tooltip` rendered without it throws an error.",
          "",
          "**Description, not name.** While open, the tooltip is the",
          "trigger's accessible *description* (`aria-describedby`); a closed",
          "tooltip is not attached to the trigger at all. For an icon button",
          "with an `aria-label` do not repeat the same text in the tooltip: a",
          "screen reader would get the name and an identical description. Add",
          "something useful instead, such as a keyboard shortcut.",
          "",
          "**Limitations.** The tooltip does not open on a touch screen, so",
          "never put essential information in it.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    open: {
      control: "boolean",
      description: "Open state in controlled mode. Use with `onOpenChange`.",
      table: { type: { summary: "boolean" } },
    },
    defaultOpen: {
      control: "boolean",
      description: "Whether the tooltip is open on first render.",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
      },
    },
    onOpenChange: {
      control: false,
      description:
        "Called with the new state when the tooltip opens or closes.",
      table: { type: { summary: "(open: boolean) => void" } },
    },
    delayDuration: {
      control: "number",
      description:
        "Delay in milliseconds before the tooltip opens on hover. Overrides the provider.",
      table: { type: { summary: "number" }, defaultValue: { summary: "700" } },
    },
    disableHoverableContent: {
      control: "boolean",
      description:
        "Closes the tooltip as soon as the pointer leaves the trigger. Do not enable it: it breaks WCAG 1.4.13 (hoverable).",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
      },
    },
  },
  decorators: [
    (Story) => (
      <TooltipProvider delayDuration={200}>
        <Story />
      </TooltipProvider>
    ),
  ],
  render: (args) => (
    <Tooltip {...args}>
      <TooltipTrigger asChild>
        <Button variant="outline">Save</Button>
      </TooltipTrigger>

      <TooltipContent>Save changes (Ctrl+S)</TooltipContent>
    </Tooltip>
  ),
} satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

// Keyboard

export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", { name: "Save" });

    // The tooltip is closed until the trigger gets focus, and a closed
    // tooltip is not attached to the trigger.
    await expect(body.queryByRole("tooltip")).not.toBeInTheDocument();
    await expect(trigger).not.toHaveAttribute("aria-describedby");

    // Keyboard focus opens the tooltip.
    await userEvent.tab();

    await expect(trigger).toHaveFocus();

    const tooltip = await body.findByRole("tooltip");

    await expect(tooltip).toHaveTextContent("Save changes (Ctrl+S)");

    // The tooltip is linked to the trigger through aria-describedby.
    await expect(trigger).toHaveAccessibleDescription("Save changes (Ctrl+S)");

    // Esc closes the tooltip (WCAG 1.4.13, Dismissible)
    // and focus stays on the trigger.
    await userEvent.keyboard("{Escape}");

    await waitFor(() => {
      expect(body.queryByRole("tooltip")).not.toBeInTheDocument();
    });

    await expect(trigger).toHaveFocus();
    await expect(trigger).not.toHaveAttribute("aria-describedby");
  },
};

// Pointer

export const Pointer: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", { name: "Save" });

    // A shared user-event instance remembers where the pointer is and, when
    // it moves onto the tooltip, tells the trigger "the pointer left".
    // A direct userEvent.hover(...) creates a new instance every time and
    // does not do that.
    const user = userEvent.setup();

    await user.hover(trigger);

    const tooltip = await body.findByRole("tooltip");

    // The pointer moves onto the tooltip itself (the element with
    // role="tooltip", not the Radix wrapper): it must not disappear
    // (WCAG 1.4.13, Hoverable).
    await user.hover(tooltip);

    await new Promise((resolve) => {
      window.setTimeout(resolve, 400);
    });

    await expect(body.getByRole("tooltip")).toBeInTheDocument();
  },
};

// InsideDialog
//
// A tooltip inside an open dialog: it must appear above the window, accept
// the pointer, and Esc must close the tooltip first and only then the dialog.

export const InsideDialog: Story = {
  render: () => (
    <Dialog defaultOpen>
      <DialogContent title="Save changes?">
        <DialogDescription>
          The tooltip below also works inside a dialog.
        </DialogDescription>

        <div style={{ marginTop: 16 }}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline">Save</Button>
            </TooltipTrigger>

            <TooltipContent>Save changes (Ctrl+S)</TooltipContent>
          </Tooltip>
        </div>
      </DialogContent>
    </Dialog>
  ),

  parameters: {
    layout: "fullscreen",
    docs: { story: { inline: false, iframeHeight: 360 } },
  },

  play: async () => {
    const body = within(document.body);

    const dialog = await body.findByRole("dialog", {
      name: "Save changes?",
    });

    // Wait for the dialog opening animation to end (see the Dialog/Open story).
    await waitFor(() => {
      expect(getComputedStyle(dialog).opacity).toBe("1");
    });

    await userEvent.hover(within(dialog).getByRole("button", { name: "Save" }));

    const tooltip = await body.findByRole("tooltip");
    const content = tooltip.parentElement;

    if (!content) {
      throw new Error("The tooltip content element was not found");
    }

    // At the center of the tooltip the topmost element must be the tooltip
    // itself, not the dialog under it.
    const rect = content.getBoundingClientRect();
    const topElement = document.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );

    await expect(content.contains(topElement)).toBe(true);

    // The first Esc closes only the tooltip.
    await userEvent.keyboard("{Escape}");

    await waitFor(() => {
      expect(body.queryByRole("tooltip")).not.toBeInTheDocument();
    });

    await expect(body.getByRole("dialog")).toBeInTheDocument();
  },
};

// ExplainsUnavailableAction
//
// A button with aria-disabled stays in the focus order, so a tooltip with
// the reason it is unavailable opens from the keyboard too. A button with
// the disabled attribute cannot be focused, so its tooltip is unreachable.

const unavailableOnClick = fn();

export const ExplainsUnavailableAction: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button aria-disabled="true" onClick={unavailableOnClick}>
          Save
        </Button>
      </TooltipTrigger>

      <TooltipContent>Fill in all fields to save</TooltipContent>
    </Tooltip>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", { name: "Save" });

    await userEvent.tab();

    await expect(trigger).toHaveFocus();
    await expect(await body.findByRole("tooltip")).toHaveTextContent(
      "Fill in all fields to save",
    );
    await expect(trigger).toHaveAccessibleDescription(
      "Fill in all fields to save",
    );

    // Pressing does not perform the action.
    await userEvent.keyboard("{Enter}");

    await expect(unavailableOnClick).not.toHaveBeenCalled();
  },
};

// WithoutTokens
//
// The component styles carry fallback values, so without tokens.css the
// tooltip keeps its dark background and light text.

export const WithoutTokens: Story = {
  play: async () => {
    const restoreTokens = withoutTokens();

    try {
      await userEvent.tab();

      const tooltip = await within(document.body).findByRole("tooltip");
      // Radix Popper marks the visible content box with `data-side`; the
      // wrapper around it, which has no paint of its own, does not have it.
      const content = tooltip.closest("[data-side]");

      if (!content) {
        throw new Error("The tooltip content element was not found");
      }

      const style = getComputedStyle(content);

      await expect(style.backgroundColor).toBe("rgb(24, 24, 27)");
      await expect(style.color).toBe("rgb(250, 250, 250)");
    } finally {
      restoreTokens();
    }
  },
};
