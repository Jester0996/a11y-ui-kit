import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsProps } from ".";

function renderTabs(props: TabsProps = {}) {
  return render(
    <Tabs defaultValue="one" {...props}>
      <TabsList aria-label="Sections">
        <TabsTrigger value="one">First</TabsTrigger>
        <TabsTrigger value="two">Second</TabsTrigger>
        <TabsTrigger value="three">Third</TabsTrigger>
      </TabsList>

      <TabsContent value="one">Content of the first</TabsContent>
      <TabsContent value="two">Content of the second</TabsContent>
      <TabsContent value="three">Content of the third</TabsContent>
    </Tabs>,
  );
}

describe("Tabs", () => {
  it("sets the tablist, tab and tabpanel roles with accessible names", () => {
    renderTabs();

    expect(
      screen.getByRole("tablist", { name: "Sections" }),
    ).toBeInTheDocument();

    expect(screen.getAllByRole("tab")).toHaveLength(3);

    expect(screen.getByRole("tabpanel", { name: "First" })).toHaveTextContent(
      "Content of the first",
    );
  });

  it("shows only the panel of the active tab", () => {
    renderTabs({ defaultValue: "two" });

    expect(screen.getByRole("tab", { name: "Second" })).toHaveAttribute(
      "aria-selected",
      "true",
    );

    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
    expect(screen.getByRole("tabpanel")).toHaveTextContent(
      "Content of the second",
    );
  });

  it("keeps only the active tab in the tab order", async () => {
    const user = userEvent.setup();

    renderTabs();

    expect(screen.getByRole("tab", { name: "Second" })).toHaveAttribute(
      "tabindex",
      "-1",
    );

    await user.tab();

    expect(screen.getByRole("tab", { name: "First" })).toHaveFocus();
  });

  it("switches tabs with the arrows, and Home and End go to the edges", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    renderTabs({ onValueChange });

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Second" })).toHaveFocus();
    expect(onValueChange).toHaveBeenLastCalledWith("two");

    await user.keyboard("{End}");

    expect(screen.getByRole("tab", { name: "Third" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent(
      "Content of the third",
    );

    await user.keyboard("{Home}");

    expect(screen.getByRole("tab", { name: "First" })).toHaveFocus();
  });

  it("wraps focus around at the ends of the list", async () => {
    const user = userEvent.setup();

    renderTabs();

    await user.tab();
    await user.keyboard("{ArrowLeft}");

    expect(screen.getByRole("tab", { name: "Third" })).toHaveFocus();
  });

  it("in manual mode an arrow moves focus and Enter activates the tab", async () => {
    const user = userEvent.setup();

    renderTabs({ activationMode: "manual" });

    await user.tab();
    await user.keyboard("{ArrowRight}");

    const second = screen.getByRole("tab", { name: "Second" });

    expect(second).toHaveFocus();
    expect(second).toHaveAttribute("aria-selected", "false");

    await user.keyboard("{Enter}");

    expect(second).toHaveAttribute("aria-selected", "true");
  });

  it("skips a disabled tab during navigation", async () => {
    const user = userEvent.setup();

    render(
      <Tabs defaultValue="one">
        <TabsList aria-label="Sections">
          <TabsTrigger value="one">First</TabsTrigger>
          <TabsTrigger value="two" disabled>
            Second
          </TabsTrigger>
          <TabsTrigger value="three">Third</TabsTrigger>
        </TabsList>

        <TabsContent value="one">One</TabsContent>
        <TabsContent value="two">Two</TabsContent>
        <TabsContent value="three">Three</TabsContent>
      </Tabs>,
    );

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Third" })).toHaveFocus();
  });

  it("moves focus from the tab into the panel on Tab", async () => {
    const user = userEvent.setup();

    renderTabs();

    await user.tab();
    await user.tab();

    expect(screen.getByRole("tabpanel")).toHaveFocus();
  });

  it("in vertical mode uses aria-orientation and the up and down arrows", async () => {
    const user = userEvent.setup();

    renderTabs({ orientation: "vertical" });

    expect(screen.getByRole("tablist")).toHaveAttribute(
      "aria-orientation",
      "vertical",
    );

    await user.tab();
    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("tab", { name: "Second" })).toHaveFocus();
  });

  it("does not wrap focus when loop is false", async () => {
    const user = userEvent.setup();

    render(
      <Tabs defaultValue="one">
        <TabsList aria-label="Sections" loop={false}>
          <TabsTrigger value="one">First</TabsTrigger>
          <TabsTrigger value="two">Second</TabsTrigger>
        </TabsList>

        <TabsContent value="one">One</TabsContent>
        <TabsContent value="two">Two</TabsContent>
      </Tabs>,
    );

    await user.tab();
    await user.keyboard("{ArrowLeft}");

    expect(screen.getByRole("tab", { name: "First" })).toHaveFocus();
  });

  it("requires an accessible name for the tab list at the type level", () => {
    // @ts-expect-error TabsList needs aria-label or aria-labelledby
    const unnamed = <TabsList>No name</TabsList>;

    expect(unnamed).toBeDefined();
  });
});
