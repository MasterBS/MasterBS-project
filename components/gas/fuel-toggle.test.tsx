import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FuelToggle } from "./fuel-toggle";

describe("FuelToggle [fuel-types]", () => {
  it("[fuel-types] renders all five fuel options including premium gasoline and kerosene", () => {
    render(<FuelToggle value="gasoline" onChange={vi.fn()} />);

    expect(screen.getByRole("radio", { name: "휘발유" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "고급휘발유" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "경유" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "등유" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "LPG" })).toBeInTheDocument();
  });

  it("[fuel-types] calls onChange with premiumGasoline when 고급휘발유 is clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FuelToggle value="gasoline" onChange={onChange} />);

    await user.click(screen.getByRole("radio", { name: "고급휘발유" }));

    expect(onChange).toHaveBeenCalledWith("premiumGasoline");
  });

  it("[fuel-types] calls onChange with kerosene when 등유 is clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FuelToggle value="gasoline" onChange={onChange} />);

    await user.click(screen.getByRole("radio", { name: "등유" }));

    expect(onChange).toHaveBeenCalledWith("kerosene");
  });
});
