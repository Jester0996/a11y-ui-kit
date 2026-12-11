import { useRef, useState, type ChangeEvent, type RefObject } from "react";

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

/** Returns the error message, or an empty string when the address is valid. */
export function validateEmail(value: string): string {
  if (value.trim() === "") {
    return "Enter your email.";
  }

  if (!EMAIL_PATTERN.test(value)) {
    return "Enter an address in the format name@example.com.";
  }

  return "";
}

export interface EmailFieldProps {
  ref: RefObject<HTMLInputElement | null>;
  value: string;
  error: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur: () => void;
}

export interface EmailField {
  /** Spread these onto `TextField`. */
  fieldProps: EmailFieldProps;

  /**
   * Validates the current value on submit. When it is invalid, shows the
   * error and moves focus to the input so a screen reader reads the label
   * and the error at once. Returns `true` when the value is valid.
   */
  validate: () => boolean;

  /** Clears the value and the error. */
  reset: () => void;
}

/**
 * The reference implementation of when a field error appears. The demo
 * page and the TextField stories both use it, so the behavior is defined
 * in one place:
 *
 * 1. Before the user types anything there is no error, and tabbing through
 *    an empty field does not create one.
 * 2. Leaving a non-empty field validates it (error after blur).
 * 3. While an error is shown it follows the input and disappears as soon as
 *    the address is fixed; a new error is not shown before the user leaves
 *    the field again.
 * 4. Submitting validates everything and focuses the field with the error.
 */
export function useEmailField(): EmailField {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const ref = useRef<HTMLInputElement>(null);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;

    setValue(nextValue);

    if (error) {
      setError(validateEmail(nextValue));
    }
  };

  const onBlur = () => {
    if (value !== "") {
      setError(validateEmail(value));
    }
  };

  const validate = () => {
    const validationError = validateEmail(value);

    setError(validationError);

    if (validationError) {
      ref.current?.focus();
      return false;
    }

    return true;
  };

  const reset = () => {
    setValue("");
    setError("");
  };

  return {
    fieldProps: { ref, value, error, onChange, onBlur },
    validate,
    reset,
  };
}
