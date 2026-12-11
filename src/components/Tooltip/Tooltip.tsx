import type { ComponentProps, ComponentPropsWithRef } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";

import { cx } from "../../utils/cx";
import styles from "./Tooltip.module.css";

export type TooltipProviderProps = ComponentProps<
  typeof TooltipPrimitive.Provider
>;

/**
 * The provider sets the show delays for every tooltip inside it and is
 * required: a `Tooltip` rendered without one throws. Wrap the application
 * once instead of wrapping each tooltip.
 */
export const TooltipProvider = TooltipPrimitive.Provider;

export type TooltipProps = ComponentProps<typeof TooltipPrimitive.Root>;

/**
 * Root of a single tooltip. Holds its open state; it opens on keyboard
 * focus and on hover, and closes on Esc.
 */
export const Tooltip = TooltipPrimitive.Root;

export type TooltipTriggerProps = ComponentPropsWithRef<
  typeof TooltipPrimitive.Trigger
>;

/**
 * The trigger must be a focusable element (button, link, field), otherwise
 * the tooltip is unreachable from the keyboard. Use `asChild`.
 */
export const TooltipTrigger = TooltipPrimitive.Trigger;

export interface TooltipContentProps extends ComponentPropsWithRef<
  typeof TooltipPrimitive.Content
> {
  /**
   * Preferred side of the trigger. The tooltip flips when there is no room.
   * @default "top"
   */
  side?: "top" | "right" | "bottom" | "left";

  /**
   * Alignment against the trigger along the chosen side.
   * @default "center"
   */
  align?: "start" | "center" | "end";

  /**
   * Distance from the trigger in pixels.
   * @default 6
   */
  sideOffset?: number;

  /**
   * Minimum distance from the viewport edge in pixels, or one value per side.
   * @default 8
   */
  collisionPadding?:
    number | Partial<Record<"top" | "right" | "bottom" | "left", number>>;
}

/**
 * Tooltip content: short text only, no links or buttons. The tooltip closes
 * on Esc, stays open while the pointer is over it and does not disappear
 * while the trigger has focus (WCAG 2.2, success criterion 1.4.13).
 *
 * When the open tooltip is the trigger's description (`aria-describedby`),
 * do not repeat the trigger's own `aria-label` in it.
 */
export function TooltipContent({
  className,
  children,
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        className={cx(styles.content, className)}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        {...props}
      >
        {children}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}
