import { useId } from "react";
import type { ComponentProps } from "react";

import { cx } from "../../utils/cx";
import styles from "./TextField.module.css";

export interface TextFieldProps extends Omit<
  ComponentProps<"input">,
  "children"
> {
  /**
   * Visible label of the field. Required: a placeholder does not replace
   * a label, because it disappears while typing and is hard to read.
   */
  label: string;

  /** Hint below the label: format, limits. */
  description?: string;

  /**
   * Error message. An empty value means there is no error.
   * Screen readers announce the error when it appears and read it
   * together with the field when focus returns to it.
   */
  error?: string;

  /** Class of the wrapper (label, input and messages). */
  className?: string;
}

/**
 * A text input with a visible label, an optional hint and an announced
 * error message. The label, hint and error are linked to the input with
 * `for`, `aria-describedby` and `aria-invalid`.
 *
 * The component only displays the error: deciding when it appears (after
 * blur, after submit) is up to the form that owns the value.
 */
export function TextField({
  label,
  description,
  error,
  id,
  className,
  type = "text",
  required,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;

  const hasError = Boolean(error);

  const describedBy =
    cx(
      description ? descriptionId : null,
      hasError ? errorId : null,
      ariaDescribedBy,
    ) || undefined;

  return (
    <div className={cx(styles.field, className)}>
      <label htmlFor={inputId} className={styles.label}>
        {label}

        {required && (
          <span className={styles.required} aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>

      {description && (
        <p id={descriptionId} className={styles.description}>
          {description}
        </p>
      )}

      <input
        {...props}
        id={inputId}
        type={type}
        required={required}
        className={styles.input}
        aria-invalid={hasError ? true : undefined}
        aria-describedby={describedBy}
      />

      {/* The container is always in the DOM: a change of text inside an
          existing live region is announced more reliably than a new
          region appearing. */}
      <p id={errorId} className={styles.error} aria-live="polite">
        {error}
      </p>
    </div>
  );
}
