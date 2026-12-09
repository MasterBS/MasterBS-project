import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FuelToggle } from "./fuel-toggle";

describe("FuelToggle [INV-2][fuel-types]", () => {
  it("[INV-2] renders each fuel option as a toggle button with the fuel's current pressed state", () => {
    render(<FuelToggle value="gasoline" onChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "휘발유" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "경유" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "LPG" })).toHaveAttribute("aria-pressed", "false");
  });

  it("[INV-2] clicking an unselected fuel option calls onChange with that fuel", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<FuelToggle value="gasoline" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "경유" }));

    expect(onChange).toHaveBeenCalledWith("diesel");
  });

  it("[fuel-types] renders all five fuel options including premium gasoline and kerosene", () => {
    render(<FuelToggle value="gasoline" onChange={vi.fn()} />);

    expect(screen.getByRole("button", { name: "휘발유" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "고급휘발유" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "경유" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "등유" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "LPG" })).toBeInTheDocument();
  });

  it("[fuel-types] calls onChange with premiumGasoline when 고급휘발유 is clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FuelToggle value="gasoline" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "고급휘발유" }));

    expect(onChange).toHaveBeenCalledWith("premiumGasoline");
  });

  it("[fuel-types] calls onChange with kerosene when 등유 is clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FuelToggle value="gasoline" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "등유" }));

    expect(onChange).toHaveBeenCalledWith("kerosene");
  });
});
