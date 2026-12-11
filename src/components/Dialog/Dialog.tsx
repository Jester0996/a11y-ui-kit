import type { ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";

import { cx } from "../../utils/cx";
import styles from "./Dialog.module.css";

export type DialogProps = ComponentProps<typeof DialogPrimitive.Root>;

/**
 * Root of a modal dialog. Holds the open state: pass `open` and
 * `onOpenChange` to control it, or `defaultOpen` to leave it uncontrolled.
 *
 * Focus is trapped inside the open dialog and returns to the trigger when
 * it closes. The page behind the dialog is hidden from screen readers.
 */
export const Dialog = DialogPrimitive.Root;

export type DialogTriggerProps = ComponentPropsWithRef<
  typeof DialogPrimitive.Trigger
>;

/** Opens the dialog. Use `asChild` to render your own button. */
export const DialogTrigger = DialogPrimitive.Trigger;

export type DialogCloseProps = ComponentPropsWithRef<
  typeof DialogPrimitive.Close
>;

/** Closes the dialog. Use `asChild` to render your own button. */
export const DialogClose = DialogPrimitive.Close;

export type DialogTitleProps = ComponentPropsWithRef<
  typeof DialogPrimitive.Title
>;

/**
 * Heading of the dialog; it becomes the dialog's accessible name.
 * `DialogContent` renders it for you when you pass the `title` prop.
 */
export function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title className={cx(styles.title, className)} {...props} />
  );
}

export type DialogDescriptionProps = ComponentPropsWithRef<
  typeof DialogPrimitive.Description
>;

/** Short explanation of the dialog; screen readers announce it after the name. */
export function DialogDescription({
  className,
  ...props
}: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      className={cx(styles.description, className)}
      {...props}
    />
  );
}

/**
 * A dialog needs an accessible name. Pass exactly one of: `title` (visible
 * heading rendered by the component), `aria-label` (name without a visible
 * heading) or `aria-labelledby` (id of an element that names the dialog).
 * Radix does not warn about a missing name, so the type enforces it.
 */
type DialogAccessibleName =
  | {
      title: ReactNode;
      "aria-label"?: never;
      "aria-labelledby"?: never;
    }
  | {
      title?: never;
      "aria-label": string;
      "aria-labelledby"?: never;
    }
  | {
      title?: never;
      "aria-label"?: never;
      "aria-labelledby": string;
    };

interface DialogContentBaseProps extends Omit<
  ComponentPropsWithRef<typeof DialogPrimitive.Content>,
  "title" | "aria-label" | "aria-labelledby"
> {
  /**
   * Accessible name of the close button.
   * @default "Close dialog"
   */
  closeLabel?: string;
}

export type DialogContentProps = DialogContentBaseProps & DialogAccessibleName;

/**
 * The dialog window with its overlay and a close button.
 * Pass `title` so the dialog gets a visible heading and an accessible name.
 */
export function DialogContent({
  className,
  children,
  title,
  closeLabel = "Close dialog",
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={styles.overlay} />

      <DialogPrimitive.Content
        className={cx(styles.content, className)}
        {...props}
      >
        {title !== undefined && <DialogTitle>{title}</DialogTitle>}

        {children}

        <DialogPrimitive.Close
          type="button"
          className={styles.closeButton}
          aria-label={closeLabel}
        >
          <span aria-hidden="true">&times;</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export type DialogFooterProps = ComponentPropsWithRef<"div">;

/** Row for the dialog's action buttons. */
export function DialogFooter({ className, ...props }: DialogFooterProps) {
  return <div className={cx(styles.actions, className)} {...props} />;
}
