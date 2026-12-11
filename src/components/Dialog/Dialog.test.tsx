import { createRef, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Button } from "../Button";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from ".";

function renderDialog(
  content: ReactNode = (
    <DialogContent title="Save changes?">
      <DialogDescription>You have unsaved changes.</DialogDescription>

      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary">Keep editing</Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  ),
) {
  return render(
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>

      {content}
    </Dialog>,
  );
}

describe("Dialog", () => {
  it("is closed until the trigger is activated", () => {
    renderDialog();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("is named by its title and described by its description", async () => {
    const user = userEvent.setup();

    renderDialog();

    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    const dialog = await screen.findByRole("dialog", { name: "Save changes?" });

    expect(dialog).toHaveAccessibleDescription("You have unsaved changes.");
    expect(
      within(dialog).getByRole("heading", { name: "Save changes?" }),
    ).toBeInTheDocument();
  });

  it("can be named with aria-label when it has no visible heading", async () => {
    const user = userEvent.setup();

    renderDialog(
      <DialogContent aria-label="Image preview">
        <p>The picture is shown here.</p>
      </DialogContent>,
    );

    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    const dialog = await screen.findByRole("dialog", {
      name: "Image preview",
    });

    expect(within(dialog).queryByRole("heading")).not.toBeInTheDocument();
  });

  it("can be named by another element with aria-labelledby", async () => {
    const user = userEvent.setup();

    renderDialog(
      <DialogContent aria-labelledby="custom-heading">
        <h2 id="custom-heading">Custom heading</h2>
      </DialogContent>,
    );

    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    expect(
      await screen.findByRole("dialog", { name: "Custom heading" }),
    ).toBeInTheDocument();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();

    renderDialog();

    const trigger = screen.getByRole("button", { name: "Open dialog" });

    await user.click(trigger);
    await screen.findByRole("dialog");

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    expect(trigger).toHaveFocus();
  });

  it("has a close button named 'Close dialog' by default", async () => {
    const user = userEvent.setup();

    renderDialog();

    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    const dialog = await screen.findByRole("dialog");

    await user.click(
      within(dialog).getByRole("button", { name: "Close dialog" }),
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("lets the close button label be overridden with closeLabel", async () => {
    const user = userEvent.setup();

    renderDialog(
      <DialogContent title="Save changes?" closeLabel="Dismiss">
        <DialogDescription>You have unsaved changes.</DialogDescription>
      </DialogContent>,
    );

    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    const dialog = await screen.findByRole("dialog");

    expect(
      within(dialog).getByRole("button", { name: "Dismiss" }),
    ).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: "Close dialog" }),
    ).not.toBeInTheDocument();
  });

  it("forwards className and ref to the dialog element", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();

    renderDialog(
      <DialogContent title="Save changes?" className="custom" ref={ref}>
        <DialogDescription>You have unsaved changes.</DialogDescription>
      </DialogContent>,
    );

    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    const dialog = await screen.findByRole("dialog");

    expect(dialog).toHaveClass("custom");
    expect(ref.current).toBe(dialog);
  });

  it("keeps DialogTitle usable on its own with aria-labelledby", async () => {
    const user = userEvent.setup();

    renderDialog(
      <DialogContent aria-labelledby="own-title">
        <DialogTitle id="own-title">Own title</DialogTitle>
      </DialogContent>,
    );

    await user.click(screen.getByRole("button", { name: "Open dialog" }));

    expect(
      await screen.findByRole("dialog", { name: "Own title" }),
    ).toBeInTheDocument();
  });

  it("requires an accessible name at the type level", () => {
    // @ts-expect-error DialogContent needs title, aria-label or aria-labelledby
    const unnamed = <DialogContent>Body</DialogContent>;

    const twoNames = (
      // @ts-expect-error title and aria-label are mutually exclusive
      <DialogContent title="Title" aria-label="Label">
        Body
      </DialogContent>
    );

    expect(unnamed).toBeDefined();
    expect(twoNames).toBeDefined();
  });
});
