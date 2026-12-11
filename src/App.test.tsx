import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";

import App from "./App";
import { TooltipProvider } from "./components/Tooltip";

function renderApp() {
  return render(
    <TooltipProvider delayDuration={0}>
      <App />
    </TooltipProvider>,
  );
}

/** Presses Tab until the element is focused, the way a keyboard user would. */
async function tabTo(user: UserEvent, element: HTMLElement, maxTabs = 40) {
  for (let index = 0; index < maxTabs; index += 1) {
    if (document.activeElement === element) {
      return;
    }

    await user.tab();
  }

  expect(element).toHaveFocus();
}

describe("App", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("has a skip link, a page heading and the demo sections", () => {
    renderApp();

    expect(
      screen.getByRole("link", { name: "Skip to main content" }),
    ).toHaveAttribute("href", "#main");

    expect(
      screen.getByRole("heading", { level: 1, name: "a11y-ui-kit" }),
    ).toBeInTheDocument();

    for (const name of ["Tabs", "Tooltip", "Text field", "Keyboard"]) {
      expect(
        screen.getByRole("heading", { level: 2, name }),
      ).toBeInTheDocument();
    }
  });

  it("shows plain text instead of a Storybook link when no URL is configured", () => {
    renderApp();

    expect(
      screen.queryByRole("link", { name: "in Storybook" }),
    ).not.toBeInTheDocument();
  });

  it("links to Storybook when the build provides its URL", async () => {
    vi.stubEnv("VITE_STORYBOOK_URL", "/a11y-ui-kit/storybook/");
    vi.resetModules();

    const { default: AppWithStorybook } = await import("./App");

    render(
      <TooltipProvider delayDuration={0}>
        <AppWithStorybook />
      </TooltipProvider>,
    );

    for (const link of screen.getAllByRole("link", { name: "in Storybook" })) {
      expect(link).toHaveAttribute("href", "/a11y-ui-kit/storybook/");
    }
  });

  it("announces saving and returns the button to its working state", async () => {
    // shouldAdvanceTime lets user-event's own waits finish under fake timers,
    // and advanceTimers lets user-event move the fake clock forward.
    vi.useFakeTimers({ shouldAdvanceTime: true });

    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    renderApp();

    const save = screen.getByRole("button", { name: "Save" });

    await user.click(save);

    expect(screen.getByText("Saving…")).toBeInTheDocument();
    expect(save).toHaveAttribute("aria-busy", "true");

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    expect(screen.getByText("Changes saved.")).toBeInTheDocument();
    expect(save).not.toHaveAttribute("aria-busy", "true");
  });

  it("confirms deletion in a dialog and returns focus to the trigger", async () => {
    const user = userEvent.setup();

    renderApp();

    const trigger = screen.getByRole("button", { name: "Delete project" });

    await user.click(trigger);

    const dialog = await screen.findByRole("dialog", {
      name: "Delete project?",
    });

    await user.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    expect(
      screen.getByText("Project deleted. This is a demo: nothing was deleted."),
    ).toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("switches tabs with the arrow keys", async () => {
    const user = userEvent.setup();

    renderApp();

    expect(
      screen.getByRole("tablist", { name: "Project details" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Overview" }));
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Activity" })).toHaveFocus();
    expect(
      screen.getByRole("tabpanel", { name: "Activity" }),
    ).toHaveTextContent("Latest changes and team comments.");
  });

  it("shows the tooltip of the unavailable button when it is reached by Tab", async () => {
    const user = userEvent.setup();

    renderApp();

    const send = screen.getByRole("button", { name: "Send" });

    expect(send).toHaveAttribute("aria-disabled", "true");

    // Closed tooltip: nothing is attached to the button yet.
    expect(send).not.toHaveAttribute("aria-describedby");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    await tabTo(user, send);

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Fill in all fields to send",
    );
    expect(send).toHaveAccessibleDescription("Fill in all fields to send");

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });

    expect(send).toHaveFocus();
    expect(send).not.toHaveAttribute("aria-describedby");
  });

  describe("subscribe form", () => {
    it("shows no error while the user just tabs through the field", async () => {
      const user = userEvent.setup();

      renderApp();

      const input = screen.getByRole("textbox", { name: "Email" });

      await tabTo(user, input);
      await user.tab();

      expect(input).not.toHaveAttribute("aria-invalid");
    });

    it("shows an error for an empty submit and returns focus to the field", async () => {
      const user = userEvent.setup();

      renderApp();

      await user.click(screen.getByRole("button", { name: "Subscribe" }));

      const input = screen.getByRole("textbox", { name: "Email" });

      expect(input).toHaveFocus();
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAccessibleDescription(
        /We will send a sign-in link to this address\..*Enter your email\./,
      );
    });

    it("checks the format on blur and clears the error once it is fixed", async () => {
      const user = userEvent.setup();

      renderApp();

      const input = screen.getByRole("textbox", { name: "Email" });

      await user.type(input, "anna@");
      await user.tab();

      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAccessibleDescription(
        /Enter an address in the format name@example\.com\./,
      );

      await user.click(input);
      await user.type(input, "example.com");

      expect(input).not.toHaveAttribute("aria-invalid");
      expect(input).not.toHaveAccessibleDescription(/Enter an address/);
    });

    it("accepts a valid address, clears the field and reports success", async () => {
      const user = userEvent.setup();

      renderApp();

      const input = screen.getByRole("textbox", { name: "Email" });

      await user.type(input, "anna@example.com");
      await user.click(screen.getByRole("button", { name: "Subscribe" }));

      expect(
        screen.getByText("Subscribed. This is a demo: nothing was sent."),
      ).toBeInTheDocument();
      expect(input).toHaveValue("");
      expect(input).not.toHaveAttribute("aria-invalid");
    });

    it("hides the success message as soon as the user types again", async () => {
      const user = userEvent.setup();

      renderApp();

      const input = screen.getByRole("textbox", { name: "Email" });

      await user.type(input, "anna@example.com");
      await user.click(screen.getByRole("button", { name: "Subscribe" }));

      await user.type(input, "b");

      expect(
        screen.queryByText("Subscribed. This is a demo: nothing was sent."),
      ).not.toBeInTheDocument();
    });
  });
});
