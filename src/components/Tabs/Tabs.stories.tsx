import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsProps } from ".";

function ProjectTabs(args: TabsProps) {
  return (
    <Tabs {...args}>
      <TabsList aria-label="Project details">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        General project information: description, members and deadlines.
      </TabsContent>

      <TabsContent value="activity">
        Latest changes and team comments.
      </TabsContent>

      <TabsContent value="settings">
        Name, access and notification settings.
      </TabsContent>
    </Tabs>
  );
}

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
  },
  args: {
    defaultValue: "overview",
  },
  render: (args) => <ProjectTabs {...args} />,
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

// Default

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const overview = canvas.getByRole("tab", { name: "Overview" });
    const activity = canvas.getByRole("tab", { name: "Activity" });
    const settings = canvas.getByRole("tab", { name: "Settings" });

    // The tab list has an accessible name.
    await expect(
      canvas.getByRole("tablist", { name: "Project details" }),
    ).toBeInTheDocument();

    // Tab lands on the active tab.
    await userEvent.tab();

    await expect(overview).toHaveFocus();
    await expect(overview).toHaveAttribute("aria-selected", "true");

    // Roving tabindex: the other tabs are outside the tab order.
    await expect(activity).toHaveAttribute("tabindex", "-1");
    await expect(settings).toHaveAttribute("tabindex", "-1");

    // The right arrow switches the tab and the panel.
    await userEvent.keyboard("{ArrowRight}");

    await expect(activity).toHaveFocus();
    await expect(activity).toHaveAttribute("aria-selected", "true");
    await expect(
      canvas.getByRole("tabpanel", { name: "Activity" }),
    ).toBeVisible();

    // End moves to the last tab.
    await userEvent.keyboard("{End}");

    await expect(settings).toHaveFocus();

    // Focus wraps around: the first tab follows the last.
    await userEvent.keyboard("{ArrowRight}");

    await expect(overview).toHaveFocus();

    // Home moves to the first tab.
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{Home}");

    await expect(overview).toHaveFocus();

    // The next Tab moves focus from the tab into its panel.
    await userEvent.tab();

    await expect(
      canvas.getByRole("tabpanel", { name: "Overview" }),
    ).toHaveFocus();
  },
};

// ManualActivation

export const ManualActivation: Story = {
  args: {
    activationMode: "manual",
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const overview = canvas.getByRole("tab", { name: "Overview" });
    const activity = canvas.getByRole("tab", { name: "Activity" });

    await userEvent.tab();

    await expect(overview).toHaveFocus();

    // An arrow moves focus only; the tab is not activated.
    await userEvent.keyboard("{ArrowRight}");

    await expect(activity).toHaveFocus();
    await expect(activity).toHaveAttribute("aria-selected", "false");
    await expect(overview).toHaveAttribute("aria-selected", "true");

    // Enter activates the focused tab.
    await userEvent.keyboard("{Enter}");

    await expect(activity).toHaveAttribute("aria-selected", "true");
    await expect(
      canvas.getByRole("tabpanel", { name: "Activity" }),
    ).toBeVisible();
  },
};

// Vertical

export const Vertical: Story = {
  args: {
    orientation: "vertical",
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const overview = canvas.getByRole("tab", { name: "Overview" });
    const activity = canvas.getByRole("tab", { name: "Activity" });

    await expect(
      canvas.getByRole("tablist", { name: "Project details" }),
    ).toHaveAttribute("aria-orientation", "vertical");

    await userEvent.tab();

    await expect(overview).toHaveFocus();

    // In a vertical list the up and down arrows switch tabs.
    await userEvent.keyboard("{ArrowDown}");

    await expect(activity).toHaveFocus();
    await expect(activity).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{ArrowUp}");

    await expect(overview).toHaveFocus();
  },
};

// WithDisabledTab

export const WithDisabledTab: Story = {
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="Payment methods">
        <TabsTrigger value="card">Card</TabsTrigger>
        <TabsTrigger value="invoice" disabled>
          Invoice
        </TabsTrigger>
        <TabsTrigger value="transfer">Transfer</TabsTrigger>
      </TabsList>

      <TabsContent value="card">Pay by bank card.</TabsContent>
      <TabsContent value="invoice">Pay by invoice.</TabsContent>
      <TabsContent value="transfer">Pay by bank transfer.</TabsContent>
    </Tabs>
  ),

  args: {
    defaultValue: "card",
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const card = canvas.getByRole("tab", { name: "Card" });
    const invoice = canvas.getByRole("tab", { name: "Invoice" });
    const transfer = canvas.getByRole("tab", { name: "Transfer" });

    await expect(invoice).toBeDisabled();

    await userEvent.tab();

    await expect(card).toHaveFocus();

    // The disabled tab is skipped.
    await userEvent.keyboard("{ArrowRight}");

    await expect(transfer).toHaveFocus();
    await expect(transfer).toHaveAttribute("aria-selected", "true");
  },
};

// ManyTabs
//
// Six tabs in a 320 px wide container do not fit on one line. The list
// scrolls inside itself, so the container (and the page) never overflows
// horizontally (WCAG 1.4.10 Reflow), and keyboard navigation still works.

const SECTIONS = [
  "Overview",
  "Activity",
  "Members",
  "Billing",
  "Integrations",
  "Settings",
] as const;

export const ManyTabs: Story = {
  render: (args) => (
    <div data-testid="narrow" style={{ width: 320 }}>
      <Tabs {...args}>
        <TabsList aria-label="Account sections">
          {SECTIONS.map((section) => (
            <TabsTrigger key={section} value={section}>
              {section}
            </TabsTrigger>
          ))}
        </TabsList>

        {SECTIONS.map((section) => (
          <TabsContent key={section} value={section}>
            {section} section.
          </TabsContent>
        ))}
      </Tabs>
    </div>
  ),

  args: {
    defaultValue: "Overview",
  },

  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const container = canvas.getByTestId("narrow");
    const list = canvas.getByRole("tablist", { name: "Account sections" });

    // The tabs are wider than the container, yet the container itself
    // does not overflow: the extra width is scrolled inside the list.
    await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    await expect(container.scrollWidth).toBeLessThanOrEqual(
      container.clientWidth,
    );

    // The last tab is reachable from the keyboard and scrolls into view.
    await userEvent.tab();
    await userEvent.keyboard("{End}");

    const last = canvas.getByRole("tab", { name: "Settings" });

    await expect(last).toHaveFocus();
    await expect(last).toHaveAttribute("aria-selected", "true");
    await expect(
      canvas.getByRole("tabpanel", { name: "Settings" }),
    ).toBeVisible();
  },
};
