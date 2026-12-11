import type { ComponentPropsWithRef } from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cx } from "../../utils/cx";
import styles from "./Tabs.module.css";

export interface TabsProps extends ComponentPropsWithRef<
  typeof TabsPrimitive.Root
> {
  /** Value of the tab that is active on first render (uncontrolled mode). */
  defaultValue?: string;

  /** Value of the active tab (controlled mode). Use with `onValueChange`. */
  value?: string;

  /** Called with the new value when the active tab changes. */
  onValueChange?: (value: string) => void;

  /**
   * Layout of the tab list and the arrow keys that move between tabs:
   * left and right for horizontal, up and down for vertical.
   * @default "horizontal"
   */
  orientation?: "horizontal" | "vertical";

  /**
   * `automatic` activates a tab as soon as it receives focus, `manual`
   * moves focus only and waits for Enter or Space.
   * @default "automatic"
   */
  activationMode?: "automatic" | "manual";
}

/**
 * Root of a set of tabs.
 *
 * Radix implements the WAI-ARIA Tabs pattern: the roles tablist, tab and
 * tabpanel, the aria-controls and aria-labelledby links, a roving tabindex
 * (only the active tab is in the tab order) and the arrow, Home and End keys.
 */
export function Tabs({ className, ...props }: TabsProps) {
  return (
    <TabsPrimitive.Root className={cx(styles.root, className)} {...props} />
  );
}

/**
 * The tab list must have an accessible name: pass either `aria-label` or
 * `aria-labelledby`. Without a name a screen reader announces just
 * "tab list".
 */
type AccessibleName =
  | { "aria-label": string; "aria-labelledby"?: never }
  | { "aria-labelledby": string; "aria-label"?: never };

interface TabsListBaseProps extends Omit<
  ComponentPropsWithRef<typeof TabsPrimitive.List>,
  "aria-label" | "aria-labelledby"
> {
  /**
   * Whether arrow-key focus wraps from the last tab to the first and back.
   * @default true
   */
  loop?: boolean;
}

export type TabsListProps = TabsListBaseProps & AccessibleName;

/**
 * Container for the tab buttons. When the tabs do not fit the available
 * width the list scrolls horizontally instead of overflowing the page.
 */
export function TabsList({ className, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List className={cx(styles.list, className)} {...props} />
  );
}

export interface TabsTriggerProps extends ComponentPropsWithRef<
  typeof TabsPrimitive.Trigger
> {
  /** Unique value that links this tab to the panel with the same `value`. */
  value: string;

  /** Disables the tab: arrow keys skip it and it cannot be activated. */
  disabled?: boolean;
}

/** A tab button. Its text is the tab's accessible name. */
export function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      className={cx(styles.trigger, className)}
      {...props}
    />
  );
}

export interface TabsContentProps extends ComponentPropsWithRef<
  typeof TabsPrimitive.Content
> {
  /** Value of the tab that shows this panel. */
  value: string;

  /** Keeps the panel in the DOM while its tab is inactive. */
  forceMount?: true;
}

/** Panel shown for the active tab. It is named by its tab. */
export function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Content
      className={cx(styles.content, className)}
      {...props}
    />
  );
}
