import type { ComponentProps, MouseEvent, ReactNode } from "react";

import { cx } from "../../utils/cx";
import styles from "./Button.module.css";

/** Visual styles of the button. */
export type ButtonVariant = "primary" | "secondary" | "outline" | "danger";

/** Button sizes. */
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ComponentProps<"button"> {
  /**
   * Visual style of the button.
   * @default "primary"
   */
  variant?: ButtonVariant;

  /**
   * Button size.
   * @default "md"
   */
  size?: ButtonSize;

  /**
   * Shows a loading indicator.
   * The button stays focusable but ignores clicks.
   * @default false
   */
  isLoading?: boolean;

  /**
   * Button content.
   * For a button without visible text pass an `aria-label`.
   */
  children: ReactNode;
}

/**
 * A button with four variants and three sizes.
 *
 * Use `aria-disabled="true"` instead of `disabled` when the button must
 * stay in the focus order, for example to explain why an action is
 * unavailable. Clicks are ignored in both cases.
 */
export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  type = "button",
  disabled = false,
  className,
  children,
  onClick,
  "aria-disabled": ariaDisabled,
  "aria-busy": ariaBusy,
  ...props
}: ButtonProps) {
  const isAriaDisabled = ariaDisabled === true || ariaDisabled === "true";

  const isInteractionDisabled = disabled || isLoading || isAriaDisabled;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isInteractionDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    onClick?.(event);
  };

  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      className={cx(styles.button, styles[variant], styles[size], className)}
      aria-busy={isLoading ? true : ariaBusy}
      aria-disabled={isLoading ? true : ariaDisabled}
      onClick={handleClick}
    >
      {isLoading && <span className={styles.spinner} aria-hidden="true" />}

      {children}
    </button>
  );
}
