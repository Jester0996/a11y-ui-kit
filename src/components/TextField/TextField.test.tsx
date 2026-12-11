import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { TextField } from ".";

describe("TextField", () => {
  it("links the label to the input", () => {
    render(<TextField label="Email" />);

    expect(screen.getByLabelText("Email")).toBe(
      screen.getByRole("textbox", { name: "Email" }),
    );
  });

  it("has type=text by default and the type can be overridden", () => {
    const { rerender } = render(<TextField label="Name" />);

    expect(screen.getByLabelText("Name")).toHaveAttribute("type", "text");

    rerender(<TextField label="Password" type="password" />);

    expect(screen.getByLabelText("Password")).toHaveAttribute(
      "type",
      "password",
    );
  });

  it("adds the hint to the accessible description", () => {
    render(<TextField label="Email" description="Work address" />);

    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      "Work address",
    );
  });

  it("does not mark the field invalid while there is no error", () => {
    render(<TextField label="Email" />);

    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
    expect(screen.getByRole("textbox")).toBeValid();
  });

  it("marks the field aria-invalid and reads the error together with the hint", () => {
    render(
      <TextField
        label="Email"
        description="Work address"
        error="Invalid address"
      />,
    );

    const input = screen.getByRole("textbox", { name: "Email" });

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Work address Invalid address");
  });

  it("removes the error from the description when it disappears", () => {
    const { rerender } = render(
      <TextField label="Email" error="Invalid address" />,
    );

    rerender(<TextField label="Email" />);

    const input = screen.getByRole("textbox");

    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAccessibleDescription();
  });

  it("announces the error through a polite live region", () => {
    render(<TextField label="Email" error="Invalid address" />);

    expect(screen.getByText("Invalid address")).toHaveAttribute(
      "aria-live",
      "polite",
    );
  });

  it("passes required to the input and hides the asterisk from screen readers", () => {
    render(<TextField label="Email" required />);

    const input = screen.getByRole("textbox", { name: "Email" });

    expect(input).toBeRequired();
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps a passed aria-describedby together with its own", () => {
    render(
      <>
        <p id="hint">External hint</p>

        <TextField
          label="Email"
          description="Work address"
          aria-describedby="hint"
        />
      </>,
    );

    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      "Work address External hint",
    );
  });

  it("uses a passed id", () => {
    render(<TextField label="Email" id="email-field" />);

    expect(screen.getByRole("textbox")).toHaveAttribute("id", "email-field");
  });

  it("applies className to the wrapper, not to the input", () => {
    const { container } = render(
      <TextField label="Email" className="custom" />,
    );

    expect(container.firstElementChild).toHaveClass("custom");
    expect(screen.getByRole("textbox")).not.toHaveClass("custom");
  });

  it("forwards ref and handlers to the input", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();

    render(<TextField label="Email" ref={ref} onChange={onChange} />);

    await user.type(screen.getByRole("textbox"), "a");

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("does not accept input when disabled", async () => {
    const user = userEvent.setup();

    render(<TextField label="Email" disabled />);

    const input = screen.getByRole("textbox");

    await user.type(input, "abc");

    expect(input).toBeDisabled();
    expect(input).toHaveValue("");
  });
});
