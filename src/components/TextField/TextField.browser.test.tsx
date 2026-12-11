import { afterEach, describe, expect, it } from "vitest";
import { cdp } from "vitest/browser";
import { cleanup, render, screen } from "@testing-library/react";

import { TextField } from ".";

type ForcedColors = "active" | "none";

async function emulateForcedColors(value: ForcedColors) {
  await cdp().send("Emulation.setEmulatedMedia", {
    features: [{ name: "forced-colors", value }],
  });
}

describe("TextField in a real browser", () => {
  afterEach(async () => {
    cleanup();
    await emulateForcedColors("none");
  });

  it("keeps an invalid field distinguishable in forced colors mode", async () => {
    render(
      <>
        <TextField label="Valid field" />
        <TextField label="Invalid field" error="Enter a valid value." />
      </>,
    );

    const valid = screen.getByLabelText("Valid field");
    const invalid = screen.getByLabelText("Invalid field");

    // Normal rendering: both fields have the same 1px border.
    await emulateForcedColors("none");

    expect(getComputedStyle(valid).borderTopWidth).toBe("1px");
    expect(getComputedStyle(invalid).borderTopWidth).toBe("1px");

    // Forced colors replace the red border color and drop the inset shadow,
    // so the invalid field must differ by something other than color.
    await emulateForcedColors("active");

    expect(getComputedStyle(valid).borderTopWidth).toBe("1px");
    expect(getComputedStyle(invalid).borderTopWidth).toBe("3px");

    // The thicker border does not change the size of the field.
    expect(invalid.getBoundingClientRect().height).toBe(
      valid.getBoundingClientRect().height,
    );
  });
});
