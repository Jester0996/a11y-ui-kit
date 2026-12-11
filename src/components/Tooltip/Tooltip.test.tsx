import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Button } from "../Button";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from ".";

function renderTooltip() {
  return render(
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button>Save</Button>
        </TooltipTrigger>

        <TooltipContent>Save changes (Ctrl+S)</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  );
}

describe("Tooltip", () => {
  it("is closed and not attached to the trigger until it gets focus or hover", () => {
    renderTooltip();

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    // A closed tooltip describes nothing: aria-describedby appears only
    // while the tooltip is open.
    expect(screen.getByRole("button", { name: "Save" })).not.toHaveAttribute(
      "aria-describedby",
    );
  });

  it("opens on keyboard focus and describes the trigger", async () => {
    const user = userEvent.setup();

    renderTooltip();

    await user.tab();

    const trigger = screen.getByRole("button", { name: "Save" });

    expect(trigger).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Save changes (Ctrl+S)",
    );
    expect(trigger).toHaveAccessibleDescription("Save changes (Ctrl+S)");
  });

  it("closes on Escape and keeps focus on the trigger", async () => {
    const user = userEvent.setup();

    renderTooltip();

    await user.tab();
    await screen.findByRole("tooltip");

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });

    const trigger = screen.getByRole("button", { name: "Save" });

    expect(trigger).toHaveFocus();
    expect(trigger).not.toHaveAttribute("aria-describedby");
  });

  it("opens on pointer hover", async () => {
    const user = userEvent.setup();

    renderTooltip();

    await user.hover(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
  });

  it("throws a clear error when rendered without TooltipProvider", () => {
    // React logs the error it is about to throw; keep the test output clean.
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    expect(() =>
      render(
        <Tooltip>
          <TooltipTrigger asChild>
            <Button>Save</Button>
          </TooltipTrigger>

          <TooltipContent>Save changes (Ctrl+S)</TooltipContent>
        </Tooltip>,
      ),
    ).toThrow(/TooltipProvider/);

    consoleError.mockRestore();
  });
});
