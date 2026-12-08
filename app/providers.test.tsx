import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Providers, useColorMode } from "./providers";

function Consumer() {
  const { mode, toggleMode } = useColorMode();
  return (
    <button type="button" onClick={toggleMode}>
      mode: {mode}
    </button>
  );
}

describe("Providers / useColorMode [S13-3]", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("[S13-3] starts in light mode when localStorage has no stored preference", () => {
    render(
      <Providers>
        <Consumer />
      </Providers>,
    );

    expect(screen.getByText("mode: light")).toBeInTheDocument();
  });

  it("[S13-3] toggling saves the new mode to localStorage", async () => {
    const user = userEvent.setup();
    render(
      <Providers>
        <Consumer />
      </Providers>,
    );

    await user.click(screen.getByRole("button"));

    expect(screen.getByText("mode: dark")).toBeInTheDocument();
    expect(window.localStorage.getItem("color-mode")).toBe("dark");
  });

  it("[S13-3] restores dark mode from localStorage on next mount (simulated refresh)", () => {
    window.localStorage.setItem("color-mode", "dark");

    render(
      <Providers>
        <Consumer />
      </Providers>,
    );

    expect(screen.getByText("mode: dark")).toBeInTheDocument();
  });

  it("[S10] toggling mode actually switches the Astryx theme's data-theme attribute (color scheme), not just internal state", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Providers>
        <Consumer />
      </Providers>,
    );

    const themedRoot = container.querySelector("[data-theme]");
    expect(themedRoot).toHaveAttribute("data-theme", "light");

    await user.click(screen.getByRole("button"));

    expect(themedRoot).toHaveAttribute("data-theme", "dark");
  });
});
