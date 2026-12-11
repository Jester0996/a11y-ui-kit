import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "../Button";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter,
} from ".";

const meta = {
  title: "Components/Dialog",
  component: Dialog,
  subcomponents: {
    DialogTrigger,
    DialogContent,
    DialogTitle,
    DialogDescription,
    DialogClose,
    DialogFooter,
  },
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: [
          "Modal dialog. Focus is trapped inside while it is open and returns",
          "to the trigger on close; the page behind it is hidden from screen",
          "readers.",
          "",
          "**Accessible name.** `DialogContent` requires one of `title`",
          "(a visible heading rendered by the component), `aria-label` or",
          "`aria-labelledby`. Radix does not warn about a missing name, so the",
          "types enforce it.",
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
      description: "Whether the dialog is open on first render.",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
      },
    },
    onOpenChange: {
      control: false,
      description: "Called with the new state when the dialog opens or closes.",
      table: { type: { summary: "(open: boolean) => void" } },
    },
    modal: {
      control: "boolean",
      description:
        "Whether the page behind is inert. Keep the default for dialogs.",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "true" },
      },
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>

      <DialogContent title="Save changes?">
        <DialogDescription>
          You have unsaved changes. You can save them or keep editing.
        </DialogDescription>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Keep editing</Button>
          </DialogClose>

          <DialogClose asChild>
            <Button variant="primary">Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", {
      name: "Open dialog",
    });

    // Open with the keyboard.
    await userEvent.tab();

    await expect(trigger).toHaveFocus();

    await userEvent.keyboard("{Enter}");

    // The dialog has an accessible name and description.
    const dialog = await body.findByRole("dialog", {
      name: "Save changes?",
    });

    await expect(dialog).toHaveAccessibleDescription(/unsaved changes/);

    // Initial focus lands on the first button.
    const firstButton = within(dialog).getByRole("button", {
      name: "Keep editing",
    });

    await waitFor(() => {
      expect(firstButton).toHaveFocus();
    });

    // Focus cycles through the focusable elements:
    // first button → Save → Close → first button.
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();

    await expect(firstButton).toHaveFocus();

    // Escape closes the dialog.
    await userEvent.keyboard("{Escape}");

    await waitFor(() => {
      expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Focus returns to the button that opened the dialog.
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  },
};

export const Confirmation: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="danger">Delete project</Button>
      </DialogTrigger>

      <DialogContent title="Delete project?">
        <DialogDescription>
          This action cannot be undone. All project data will be deleted.
        </DialogDescription>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>

          <DialogClose asChild>
            <Button variant="danger">Delete</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", {
      name: "Delete project",
    });

    await userEvent.tab();

    await expect(trigger).toHaveFocus();

    await userEvent.keyboard("{Enter}");

    const dialog = await body.findByRole("dialog", {
      name: "Delete project?",
    });

    await expect(dialog).toHaveAccessibleDescription(
      /This action cannot be undone/,
    );

    const cancelButton = within(dialog).getByRole("button", {
      name: "Cancel",
    });

    await waitFor(() => {
      expect(cancelButton).toHaveFocus();
    });

    await userEvent.keyboard("{Escape}");

    await waitFor(() => {
      expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    });

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  },
};

// Shared markup for the stories below: the "Save changes?" dialog.

function SaveDialog({ defaultOpen = false }: { defaultOpen?: boolean }) {
  return (
    <Dialog defaultOpen={defaultOpen}>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>

      <DialogContent title="Save changes?">
        <DialogDescription>You have unsaved changes.</DialogDescription>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Keep editing</Button>
          </DialogClose>

          <DialogClose asChild>
            <Button variant="primary">Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Open
//
// The story stays with the dialog open. The a11y addon runs axe after the
// play function, so this story is what checks the accessibility of the open
// window (in Default and Confirmation the dialog is already closed by then).

export const Open: Story = {
  render: () => <SaveDialog defaultOpen />,

  parameters: {
    layout: "fullscreen",
    docs: { story: { inline: false, iframeHeight: 360 } },
  },

  play: async () => {
    const dialog = await within(document.body).findByRole("dialog", {
      name: "Save changes?",
    });

    // Wait for the opening animation to end: axe run in the middle of it
    // sees semi-transparent colors and may report a false contrast failure.
    await waitFor(() => {
      expect(getComputedStyle(dialog).opacity).toBe("1");
    });
  },
};

// WithoutVisibleTitle
//
// A dialog without a visible heading is named with aria-label instead.

export const WithoutVisibleTitle: Story = {
  render: () => (
    <Dialog defaultOpen>
      <DialogContent aria-label="Image preview">
        <DialogDescription>
          A preview of the selected picture is shown here.
        </DialogDescription>
      </DialogContent>
    </Dialog>
  ),

  parameters: {
    layout: "fullscreen",
    docs: { story: { inline: false, iframeHeight: 360 } },
  },

  play: async () => {
    const dialog = await within(document.body).findByRole("dialog", {
      name: "Image preview",
    });

    await waitFor(() => {
      expect(getComputedStyle(dialog).opacity).toBe("1");
    });

    await expect(within(dialog).queryByRole("heading")).not.toBeInTheDocument();
  },
};

// ModalBehavior

export const ModalBehavior: Story = {
  render: () => <SaveDialog />,

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", { name: "Open dialog" });

    await userEvent.click(trigger);

    const dialog = await body.findByRole("dialog", {
      name: "Save changes?",
    });

    // The page content under the dialog is hidden from screen readers.
    await expect(
      body.queryByRole("button", { name: "Open dialog" }),
    ).not.toBeInTheDocument();

    const firstButton = within(dialog).getByRole("button", {
      name: "Keep editing",
    });

    await waitFor(() => {
      expect(firstButton).toHaveFocus();
    });

    // Shift+Tab from the first element goes to the last one: the close button.
    await userEvent.tab({ shift: true });

    await expect(
      within(dialog).getByRole("button", { name: "Close dialog" }),
    ).toHaveFocus();
  },
};

// CloseWithButton

export const CloseWithButton: Story = {
  render: () => <SaveDialog />,

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", { name: "Open dialog" });

    await userEvent.click(trigger);

    const dialog = await body.findByRole("dialog");

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Close dialog" }),
    );

    await waitFor(() => {
      expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Focus returns to the button that opened the dialog.
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  },
};

// CloseWithOverlay

export const CloseWithOverlay: Story = {
  render: () => <SaveDialog />,

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);

    const trigger = canvas.getByRole("button", { name: "Open dialog" });

    await userEvent.click(trigger);

    const dialog = await body.findByRole("dialog");

    // In Radix the overlay sits in the DOM right before the dialog content.
    const overlay = dialog.previousElementSibling;

    if (!(overlay instanceof HTMLElement)) {
      throw new Error("The dialog overlay was not found");
    }

    await userEvent.click(overlay);

    await waitFor(() => {
      expect(body.queryByRole("dialog")).not.toBeInTheDocument();
    });

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  },
};
